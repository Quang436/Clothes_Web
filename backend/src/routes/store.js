const router = require("express").Router();
const { model, Schema } = require("mongoose");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");
const { Activity, notify, bus } = require("../services/activity");
const { validSize } = require("../services/inventory");
const Product = require("../models/Product");
const User = require("../models/User");
const Invoice = require("../models/Invoice");
const Review = require("../models/Review");
const upload = require("../middlewares/upload");
const Banner = model(
  "Banner",
  new Schema({ title: String, image: String, category: String, active: Boolean }),
);
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const bad = (res, error) => res.status(400).json({ error });
const clean = (v, n = 200) => (typeof v === "string" ? v.trim().slice(0, n) : "");

router.get(
  "/banner",
  wrap(async (_, res) => res.json(await Banner.findOne({ active: true }))),
);
router.get(
  "/viewed",
  wrap(async (req, res) => {
    const ids = clean(req.query.ids, 400)
      .split(",")
      .filter((id) => /^[a-f0-9]{24}$/i.test(id))
      .slice(0, 12);
    const products = await Product.find({ _id: { $in: ids }, isDeleted: false }).populate(
      "category",
      "name slug",
    );
    res.json(ids.map((id) => products.find((p) => p.id === id)).filter(Boolean));
  }),
);
router.use(verifyToken);
router.put(
  "/addresses",
  wrap(async (req, res) => {
    const list = req.body.addresses;
    if (!Array.isArray(list) || list.length > 10) return bad(res, "Tối đa 10 địa chỉ");
    const addresses = list.map((a) => ({
      label: clean(a.label, 40),
      recipient: clean(a.recipient, 80),
      address: clean(a.address),
      phone: clean(a.phone, 15),
    }));
    if (addresses.some((a) => !a.label || !a.recipient || !a.address || !/^0\d{9}$/.test(a.phone)))
      return bad(res, "Kiểm tra tên, địa chỉ và số điện thoại 10 chữ số");
    await User.updateOne({ _id: req.user.id }, { $set: { addresses } });
    res.json(addresses);
  }),
);

router.get(
  "/notifications",
  wrap(async (req, res) => {
    const channels = [req.user.id];
    if (req.user.role === "admin") channels.push("admin");
    const latest = () =>
      Activity.find({ audience: { $in: channels } })
        .sort({ _id: -1 })
        .limit(30);
    if (req.query.stream !== "1") return res.json(await latest());
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    const send = (row) => res.write("data: " + JSON.stringify(row) + "\n\n");
    const timer = setInterval(() => res.write(": ping\n\n"), 20000);
    channels.forEach((k) => bus.on(k, send));
    res.on("close", () => {
      clearInterval(timer);
      channels.forEach((k) => bus.off(k, send));
    });
    send(await latest());
  }),
);

router.post(
  "/returns/:id",
  wrap(async (req, res) => {
    const reason = clean(req.body.reason, 500),
      kind = req.body.kind;
    if (!reason || !["exchange", "return"].includes(kind))
      return bad(res, "Cần chọn loại và nhập lý do");
    const order = await Invoice.findOneAndUpdate(
      {
        _id: req.params.id,
        "user.id": req.user._id,
        status: "completed",
        isDeleted: false,
        "returnRequest.status": { $exists: false },
      },
      { $set: { returnRequest: { kind, reason, status: "requested", createdAt: new Date() } } },
      { new: true },
    );
    if (!order) return bad(res, "Đơn chưa hoàn thành hoặc đã có yêu cầu");
    await notify("admin", "Yêu cầu đổi trả #" + order.id.slice(-8), "/admin/tools?tab=returns");
    res.json(order.returnRequest);
  }),
);

router.use(isAdmin);
router.get(
  "/audit",
  wrap(async (_, res) =>
    res.json(await Activity.find({ audience: "audit" }).sort({ _id: -1 }).limit(150)),
  ),
);
router.get(
  "/returns",
  wrap(async (_, res) =>
    res.json(await Invoice.find({ "returnRequest.status": { $exists: true } }).sort({ updatedAt: -1 })),
  ),
);
router.patch(
  "/returns/:id",
  wrap(async (req, res) => {
    const status = req.body.status,
      note = clean(req.body.note);
    if (!["approved", "rejected", "resolved"].includes(status))
      return bad(res, "Trạng thái không hợp lệ");
    const order = await Invoice.findOneAndUpdate(
      { _id: req.params.id, "returnRequest.status": status === "resolved" ? "approved" : "requested" },
      {
        $set: {
          "returnRequest.status": status,
          "returnRequest.note": note,
          "returnRequest.updatedAt": new Date(),
        },
      },
      { new: true },
    );
    if (!order) return bad(res, "Yêu cầu đã thay đổi");
    await notify(
      String(order.user.id),
      "Đổi trả #" +
        order.id.slice(-8) +
        " · " +
        { approved: "Đã duyệt", rejected: "Từ chối", resolved: "Đã xử lý" }[status],
      "/my-invoices?order=" + order.id,
    );
    res.json(order);
  }),
);
router.get(
  "/inventory",
  wrap(async (_, res) => res.json(await Product.find().sort({ name: 1 }))),
);
router.put(
  "/inventory/:id",
  wrap(async (req, res) => {
    const p = await Product.findById(req.params.id);
    const stock = req.body.stock;
    if (
      !p ||
      !stock ||
      !p.sizes.length ||
      p.sizes.some(
        (s) => !validSize(s) || !Number.isSafeInteger(stock[s]) || stock[s] < 0 || stock[s] > 1000000,
      )
    )
      return bad(res, "Tồn kho mỗi cỡ phải là số nguyên từ 0 đến 1 triệu");
    const sizeStock = Object.fromEntries(p.sizes.map((s) => [s, stock[s]]));
    const quantity = Object.values(sizeStock).reduce((sum, n) => sum + n, 0);
    const updated = await Product.findOneAndUpdate(
      { _id: p.id, updatedAt: req.body.updatedAt, isDeleted: false },
      { $set: { sizeStock, quantity } },
      { new: true },
    );
    if (!updated) return bad(res, "Kho đã thay đổi, hãy tải lại");
    res.json(updated);
  }),
);
router.patch(
  "/restore/:id",
  wrap(async (req, res) => {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { $set: { isDeleted: false } },
      { new: true },
    );
    if (!product) return bad(res, "Không tìm thấy sản phẩm trong thùng rác");
    res.json(product);
  }),
);
router.get(
  "/reviews",
  wrap(async (_, res) =>
    res.json(await Review.find().sort({ _id: -1 }).populate("user", "name").populate("product", "name")),
  ),
);
router.put(
  "/banner",
  upload.single("image"),
  wrap(async (req, res) => {
    const title = clean(req.body.title, 80),
      category = clean(req.body.category, 80);
    if (!req.file || !title) return bad(res, "Cần ảnh và tiêu đề");
    res.json(
      await Banner.findOneAndUpdate(
        {},
        { $set: { title, category, active: true, image: "/uploads/" + req.file.filename } },
        { upsert: true, new: true },
      ),
    );
  }),
);
router.delete(
  "/banner",
  wrap(async (_, res) => {
    await Banner.updateMany({}, { $set: { active: false } });
    res.sendStatus(204);
  }),
);
router.get("/report", wrap(require("../services/report")));
module.exports = router;

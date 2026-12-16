const mongoose = require("mongoose");
const Stripe = require("stripe");
const Invoice = require("../models/Invoice");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const { evaluateCoupon } = require("./couponController");
const config = require("../config");

const ALLOWED_STATUSES = ["pending", "paid", "shipped", "completed", "cancelled"];
const ALLOWED_PAYMENT_METHODS = ["cod", "stripe"];

const getStripeClient = () => {
  const key = config.STRIPE_SECRET_KEY;
  if (
    !key ||
    !/^sk_(test|live)_[a-zA-Z0-9]{20,}$/.test(key) ||
    key.includes("replace_me") ||
    key.includes("your_stripe")
  ) {
    return null;
  }
  return new Stripe(key);
};

const getPaymentOptions = (_req, res) => {
  const stripeMode = getStripeClient() ? config.STRIPE_SECRET_KEY.split("_")[1] : null;
  res.json({ stripeMode });
};

const restoreStock = async (deductedList) => {
  for (const entry of deductedList) {
    await Product.updateOne(
      { _id: entry.productId },
      { $inc: { quantity: entry.quantity } }
    );
  }
};

const releaseCoupon = async (couponId) => {
  if (!couponId) return;
  await Coupon.updateOne(
    { _id: couponId, usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } }
  );
};

// POST /api/invoices (Đã đăng nhập)
const createInvoice = async (req, res, next) => {
  const deductedStock = [];
  let claimedCouponId = null;

  try {
    const {
      items,
      address,
      phoneNumber,
      recipientName,
      expectedTotal,
      couponCode,
      paymentMethod = "cod",
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ error: "Giỏ hàng trống, vui lòng chọn ít nhất một sản phẩm" });
    }
    if (!address || !String(address).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập địa chỉ nhận hàng" });
    }
    if (!phoneNumber || !String(phoneNumber).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập số điện thoại nhận hàng" });
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res
        .status(400)
        .json({ error: "Phương thức thanh toán không hợp lệ (cod hoặc stripe)" });
    }

    // Chuẩn hóa danh sách sản phẩm và kiểm tra dữ liệu đầu vào
    const normalizedItems = [];
    const neededByProduct = new Map();

    for (const rawItem of items) {
      const productId =
        rawItem?.productId ||
        (typeof rawItem?.product === "string"
          ? rawItem.product
          : rawItem?.product?._id || rawItem?.product?.id);

      const size = String(rawItem?.size || "").trim();
      const quantity = Number(rawItem?.quantity);

      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ error: "Mã sản phẩm không hợp lệ" });
      }
      if (!size) {
        return res.status(400).json({ error: "Vui lòng chọn kích cỡ (size) cho sản phẩm" });
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ error: "Số lượng sản phẩm phải là số nguyên dương" });
      }

      const idStr = String(productId);
      normalizedItems.push({ productId: idStr, size, quantity });
      neededByProduct.set(idStr, (neededByProduct.get(idStr) || 0) + quantity);
    }

    // Lấy thông tin sản phẩm thật từ CSDL để tính lại giá (không tin giá từ client)
    const productIds = Array.from(neededByProduct.keys());
    const products = await Product.find({
      _id: { $in: productIds },
      isDeleted: false,
    });

    const productMap = new Map(products.map((p) => [String(p._id), p]));

    for (const item of normalizedItems) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res
          .status(404)
          .json({ error: "Một số sản phẩm không tồn tại hoặc đã ngừng bán" });
      }
      if (
        Array.isArray(product.sizes) &&
        product.sizes.length > 0 &&
        !product.sizes.includes(item.size)
      ) {
        return res.status(400).json({
          error: `Sản phẩm "${product.name}" không hỗ trợ size "${item.size}"`,
        });
      }
    }

    const subtotal = normalizedItems.reduce(
      (sum, item) => sum + productMap.get(item.productId).price * item.quantity,
      0
    );

    // Áp dụng mã giảm giá (nếu có) và tính lại hoàn toàn trên server
    let appliedCouponCode = "";
    let discountAmount = 0;
    let couponToClaim = null;

    if (couponCode && String(couponCode).trim()) {
      const couponEval = await evaluateCoupon(couponCode, subtotal);
      if (couponEval.error) {
        return res
          .status(couponEval.statusCode || 400)
          .json({ error: couponEval.error });
      }
      couponToClaim = couponEval.coupon;
      appliedCouponCode = couponEval.coupon.code;
      discountAmount = couponEval.discountAmount;
    }

    const totalAmount = Math.max(0, subtotal - discountAmount);
    if (expectedTotal !== undefined && totalAmount !== expectedTotal) {
      return res
        .status(409)
        .json({ error: "Giá hoặc ưu đãi đã thay đổi. Vui lòng kiểm tra lại giỏ hàng." });
    }

    // Trừ lượt sử dụng mã giảm giá (atomic) nếu có giới hạn lượt
    if (couponToClaim) {
      const claimFilter = { _id: couponToClaim._id, isActive: true };
      if (couponToClaim.usageLimit > 0) {
        claimFilter.usedCount = { $lt: couponToClaim.usageLimit };
      }
      const claimed = await Coupon.findOneAndUpdate(
        claimFilter,
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!claimed) {
        return res.status(400).json({ error: "Mã giảm giá đã hết lượt sử dụng" });
      }
      claimedCouponId = claimed._id;
    }

    // Trừ tồn kho an toàn (atomic) cho từng sản phẩm
    for (const [productId, neededQty] of neededByProduct.entries()) {
      const product = productMap.get(productId);
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          price: productMap.get(productId).price,
          isDeleted: false,
          quantity: { $gte: neededQty },
        },
        { $inc: { quantity: -neededQty } },
        { new: true }
      );

      if (!updatedProduct) {
        await restoreStock(deductedStock);
        await releaseCoupon(claimedCouponId);
        return res.status(400).json({
          error: `Sản phẩm "${product.name}" không đủ tồn kho`,
        });
      }

      deductedStock.push({ productId, quantity: neededQty });
    }

    // Xây dựng snapshot sản phẩm & tính lại tổng tiền từ giá CSDL
    const invoiceItems = normalizedItems.map((item) => {
      const product = productMap.get(item.productId);
      return {
        product: {
          id: product._id,
          name: product.name,
          price: product.price,
          image: product.image || "",
        },
        size: item.size,
        quantity: item.quantity,
      };
    });

    // Nếu thanh toán Stripe -> tạo PaymentIntent trước khi lưu hóa đơn
    let paymentIntent;
    if (paymentMethod === "stripe") {
      const stripe = getStripeClient();
      if (!stripe) {
        await restoreStock(deductedStock);
        await releaseCoupon(claimedCouponId);
        return res.status(503).json({ error: "Thanh toán thẻ tạm thời không khả dụng." });
      }

      try {
        paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(totalAmount),
          currency: "vnd",
          payment_method_types: ["card"],
          metadata: {
            userId: String(req.user._id),
            userEmail: req.user.email,
          },
        });
      } catch {
        await restoreStock(deductedStock);
        await releaseCoupon(claimedCouponId);
        return res.status(400).json({
          error: "Không thể khởi tạo thanh toán thẻ. Vui lòng thử lại.",
        });
      }
    }

    // Lấy thông tin user trực tiếp từ token (req.user)
    const invoice = await Invoice.create({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
      items: invoiceItems,
      subtotal,
      discountAmount,
      couponCode: appliedCouponCode,
      totalAmount,
      status: "pending",
      paymentMethod,
      recipientName: String(recipientName || "").trim() || req.user.name,
      stripePaymentIntentId: paymentIntent?.id,
      address: String(address).trim(),
      phoneNumber: String(phoneNumber).trim(),
    });

    const responsePayload = {
      message: "Đặt hàng thành công",
      invoice,
    };
    if (paymentIntent) {
      responsePayload.clientSecret = paymentIntent.client_secret;
    }

    return res.status(201).json(responsePayload);
  } catch (error) {
    if (deductedStock.length > 0) {
      await restoreStock(deductedStock).catch(() => {});
    }
    if (claimedCouponId) {
      await releaseCoupon(claimedCouponId).catch(() => {});
    }
    return next(error);
  }
};

// GET /api/invoices/my (Đã đăng nhập)
const getMyInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({
      "user.id": req.user._id,
      isDeleted: false,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ invoices });
  } catch (error) {
    return next(error);
  }
};

// Chỉ ghi nhận tiền khi Stripe xác nhận đúng giao dịch, chủ đơn và số tiền.
async function recordPayment(intent) {
  if (intent.status !== "succeeded" || intent.currency !== "vnd" || !intent.metadata?.userId) return null;
  const filter = {
    stripePaymentIntentId: intent.id,
    paymentMethod: "stripe",
    totalAmount: intent.amount_received,
    "user.id": intent.metadata.userId,
    isDeleted: false,
  };
  const paid = await Invoice.findOneAndUpdate(
    { ...filter, status: "pending" }, { $set: { status: "paid" } }, { new: true }
  );
  // Webhook và trình duyệt có thể xác nhận cùng lúc.
  return paid || Invoice.findOne({ ...filter, status: { $in: ["paid", "shipped", "completed"] } });
}

const stripeWebhook = async (req, res, next) => {
  const stripe = getStripeClient();
  if (!stripe || !config.STRIPE_WEBHOOK_SECRET) return res.sendStatus(503);
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, req.headers["stripe-signature"], config.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return res.sendStatus(400);
  }
  try {
    if (event.type === "payment_intent.succeeded") await recordPayment(event.data.object);
    return res.sendStatus(200);
  } catch (error) {
    return next(error);
  }
};

// PUT /api/invoices/:id/pay — đồng bộ trạng thái hoặc tiếp tục thanh toán cùng một đơn.
const markInvoicePaid = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Mã đơn hàng không hợp lệ." });
    }
    const invoice = await Invoice.findOne({ _id: id, "user.id": req.user._id, isDeleted: false });
    if (!invoice) return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
    if (invoice.paymentMethod !== "stripe" || invoice.status === "cancelled") {
      return res.status(409).json({ error: "Đơn hàng này không thể thanh toán bằng thẻ." });
    }
    if (invoice.status !== "pending") return res.json({ invoice });

    const stripe = getStripeClient();
    if (!stripe || !invoice.stripePaymentIntentId) {
      return res.status(503).json({ error: "Chưa thể xác minh giao dịch này." });
    }
    const intent = await stripe.paymentIntents.retrieve(invoice.stripePaymentIntentId);
    if (intent.status === "succeeded") {
      const paid = await recordPayment(intent);
      if (!paid) return res.status(409).json({ error: "Thông tin thanh toán không khớp." });
      return res.json({ invoice: paid });
    }
    if (["requires_payment_method", "requires_action", "requires_confirmation"].includes(intent.status)) {
      return res.json({ invoice, clientSecret: intent.client_secret });
    }
    return res.json({ invoice });
  } catch (error) {
    return next(error);
  }
};

async function cancelPendingPayment(invoice) {
  if (invoice.paymentMethod !== "stripe" || !invoice.stripePaymentIntentId) return true;
  const stripe = getStripeClient();
  if (!stripe) return false;
  const intent = await stripe.paymentIntents.retrieve(invoice.stripePaymentIntentId);
  if (intent.status === "canceled") return true;
  if (intent.status === "succeeded") {
    await recordPayment(intent);
    return false;
  }
  if (intent.status === "processing") return false;
  const cancelled = await stripe.paymentIntents.cancel(intent.id);
  return cancelled.status === "canceled";
}

// PUT /api/invoices/:id/cancel (Đã đăng nhập - hủy đơn pending, hoàn lại tồn kho)
const cancelInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID hóa đơn không hợp lệ" });
    }

    const existing = await Invoice.findOne({ _id: id, isDeleted: false });
    if (!existing) {
      return res.status(404).json({ error: "Không tìm thấy hóa đơn" });
    }

    const isOwner = String(existing.user.id) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ error: "Bạn không có quyền hủy hóa đơn này" });
    }

    if (existing.status !== "pending") {
      return res.status(400).json({
        error: "Chỉ có thể hủy hóa đơn khi đang ở trạng thái chờ xác nhận (pending)",
      });
    }

    if (!(await cancelPendingPayment(existing))) {
      return res.status(409).json({ error: "Giao dịch chưa thể hủy. Vui lòng kiểm tra lại trạng thái đơn hàng." });
    }
    // Chuyển trạng thái atomic để tránh trường hợp bấm hủy 2 lần làm hoàn tồn kho 2 lần
    const updatedInvoice = await Invoice.findOneAndUpdate(
      { _id: id, status: "pending", isDeleted: false },
      { $set: { status: "cancelled" } },
      { new: true }
    );

    if (!updatedInvoice) {
      return res.status(400).json({
        error: "Hóa đơn không còn ở trạng thái pending để hủy",
      });
    }

    await restoreStock(
      updatedInvoice.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }))
    );

    return res.status(200).json({
      message: "Hủy hóa đơn thành công và đã hoàn lại tồn kho",
      invoice: updatedInvoice,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/invoices (Admin - danh sách hóa đơn)
const getInvoices = async (req, res, next) => {
  try {
    const { status, search } = req.query || {};
    const filter = { isDeleted: false };

    if (status && ALLOWED_STATUSES.includes(String(status))) {
      filter.status = String(status);
    }

    if (search && String(search).trim()) {
      const trimmed = String(search).trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      const orConditions = [
        { "user.name": regex },
        { "user.email": regex },
        { phoneNumber: regex },
        { address: regex },
      ];
      if (mongoose.Types.ObjectId.isValid(trimmed)) {
        orConditions.push({ _id: new mongoose.Types.ObjectId(trimmed) });
      }
      filter.$or = orConditions;
    }

    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ invoices });
  } catch (error) {
    return next(error);
  }
};

// GET /api/invoices/:id (Admin - chi tiết hóa đơn)
const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID hóa đơn không hợp lệ" });
    }

    const invoice = await Invoice.findOne({ _id: id, isDeleted: false });
    if (!invoice) {
      return res.status(404).json({ error: "Không tìm thấy hóa đơn" });
    }

    return res.status(200).json({ invoice });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/invoices/:id (Admin - đổi trạng thái hóa đơn)
const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID hóa đơn không hợp lệ" });
    }
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Trạng thái không hợp lệ. Chỉ chấp nhận: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    const invoice = await Invoice.findOne({ _id: id, isDeleted: false });
    if (!invoice) {
      return res.status(404).json({ error: "Không tìm thấy hóa đơn" });
    }

    if (invoice.status === status) {
      return res.status(200).json({
        message: "Trạng thái hóa đơn không thay đổi",
        invoice,
      });
    }

    if (invoice.status === "cancelled") {
      return res.status(400).json({
        error: "Không thể thay đổi trạng thái của hóa đơn đã hủy",
      });
    }

    if (invoice.paymentMethod === "stripe" && invoice.stripePaymentIntentId) {
      if (status === "pending" || (invoice.status === "pending" && status !== "cancelled")) {
        return res.status(409).json({ error: "Trạng thái thanh toán phải được xác minh qua Stripe." });
      }
      if (status === "cancelled" && !(await cancelPendingPayment(invoice))) {
        return res.status(409).json({ error: "Không thể hủy giao dịch thẻ đang xử lý hoặc đã thanh toán." });
      }
    }

    // Nếu admin chuyển đơn sang cancelled -> hoàn lại tồn kho (atomic)
    if (status === "cancelled") {
      const cancelledInvoice = await Invoice.findOneAndUpdate(
        { _id: id, status: { $ne: "cancelled" }, isDeleted: false },
        { $set: { status: "cancelled" } },
        { new: true }
      );
      if (!cancelledInvoice) {
        return res.status(400).json({ error: "Hóa đơn đã được hủy trước đó" });
      }
      await restoreStock(
        cancelledInvoice.items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        }))
      );
      return res.status(200).json({
        message: "Đã hủy hóa đơn và hoàn lại tồn kho",
        invoice: cancelledInvoice,
      });
    }

    invoice.status = status;
    await invoice.save();

    return res.status(200).json({
      message: "Cập nhật trạng thái hóa đơn thành công",
      invoice,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPaymentOptions,
  stripeWebhook,
  createInvoice,
  getMyInvoices,
  markInvoicePaid,
  cancelInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoiceStatus,
};

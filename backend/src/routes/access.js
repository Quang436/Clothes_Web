const router = require("express").Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const nodemailer = require("nodemailer");
const { model, Schema } = require("mongoose");
const User = require("../models/User");
const { signToken, sanitizeUser } = require("../controllers/userController");
const env = process.env;
const Reset = model(
  "PasswordReset",
  new Schema({
    email: { type: String, unique: true },
    digest: String,
    createdAt: { type: Date, expires: 600 },
    attempts: Number,
  }),
);
const digest = (email, code) =>
  crypto
    .createHmac("sha256", env.JWT_SECRET)
    .update(email + ":" + code)
    .digest("hex");
const emailOf = (req) =>
  String(req.body.email || "")
    .trim()
    .toLowerCase();
const accepted = { message: "Nếu email tồn tại, mã xác nhận sẽ được gửi và có hiệu lực 10 phút." };
router.get("/methods", (_, res) =>
  res.json({ google: env.GOOGLE_CLIENT_ID || "", email: !!(env.SMTP_HOST && env.SMTP_FROM) }),
);

router.post("/forgot", async (req, res, next) => {
  try {
    if (!env.SMTP_HOST || !env.SMTP_FROM)
      return res.status(503).json({ error: "Chưa cấu hình gửi email." });
    const email = emailOf(req);
    if (!(await User.exists({ email, isDeleted: false, isBlocked: false }))) return res.json(accepted);
    const code = String(crypto.randomInt(100000, 1000000));
    const row = await Reset.findOneAndUpdate(
      { email, createdAt: { $lt: new Date(Date.now() - 60000) } },
      { $set: { digest: digest(email, code), createdAt: new Date(), attempts: 0 } },
      { upsert: true, new: true },
    );
    const port = Number(env.SMTP_PORT || 587);
    const mail = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
    try {
      await mail.sendMail({
        from: env.SMTP_FROM,
        to: email,
        subject: "Clothes Web · Đặt lại mật khẩu",
        text: "Mã xác nhận của bạn là " + code + ". Mã hết hạn sau 10 phút. Không chia sẻ mã này.",
      });
    } catch {
      await Reset.deleteOne({ _id: row.id, digest: row.digest });
      return res.status(503).json({ error: "Không thể gửi email lúc này." });
    }
    res.json(accepted);
  } catch (e) {
    if (e.code === 11000) return res.json(accepted);
    next(e);
  }
});
router.post("/reset", async (req, res, next) => {
  try {
    const email = emailOf(req),
      password = req.body.password;
    if (typeof password !== "string" || password.length < 6)
      return res.status(400).json({ error: "Mật khẩu tối thiểu 6 ký tự." });
    const filter = { email, attempts: { $lt: 5 }, createdAt: { $gt: new Date(Date.now() - 600000) } };
    const reset = await Reset.findOneAndDelete({
      ...filter,
      digest: digest(email, String(req.body.code)),
    });
    if (!reset) {
      await Reset.updateOne(filter, { $inc: { attempts: 1 } });
      return res.status(400).json({ error: "Mã sai hoặc đã hết hạn." });
    }
    await User.updateOne(
      { email, isDeleted: false, isBlocked: false },
      { $set: { password: await bcrypt.hash(password, 12) }, $inc: { authVersion: 1 } },
    );
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
});
router.post("/google", async (req, res) => {
  const audience = env.GOOGLE_CLIENT_ID;
  if (!audience) return res.status(503).json({ error: "Chưa cấu hình Google." });
  try {
    const ticket = await new OAuth2Client(audience).verifyIdToken({
      audience,
      idToken: req.body.credential,
    });
    const data = ticket.getPayload();
    if (!data?.email_verified || !data.sub || !data.email) throw Error();
    const email = data.email.toLowerCase();
    let user = await User.findOne({ email }).select("+googleId");
    if (!user) {
      user = await User.create({
        name: data.name || email,
        email,
        googleId: data.sub,
        password: await bcrypt.hash(crypto.randomUUID(), 12),
      });
    }
    if (user.isDeleted || user.isBlocked || user.role !== "user" || user.googleId !== data.sub)
      return res
        .status(403)
        .json({ error: "Tài khoản không hỗ trợ đăng nhập Google. Hãy dùng mật khẩu." });
    const profile = sanitizeUser(user);
    delete profile.googleId;
    res.json({ user: profile, token: signToken(user) });
  } catch {
    res.status(401).json({ error: "Không xác minh được tài khoản Google." });
  }
});
module.exports = router;

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const config = require("../config");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeUser = (userDoc) => {
  const userObj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete userObj.password;
  return userObj;
};

const signToken = (user) => {
  if (!config.JWT_SECRET) {
    const err = new Error("Thiếu cấu hình JWT_SECRET trong biến môi trường");
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: user._id, role: user.role, version: user.authVersion || 0 }, config.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// POST /api/users/signup (Công khai)
const signup = async (req, res, next) => {
  try {
    const { name, email, password, phone = "", address = "" } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập họ tên" });
    }
    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ error: "Email không hợp lệ" });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ error: "Email đã được sử dụng" });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user", // Không bao giờ tin role từ client
      phone: String(phone || "").trim(),
      address: String(address || "").trim(),
    });

    const token = signToken(user);
    return res.status(201).json({
      message: "Đăng ký thành công",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/users/login (Công khai)
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: "Vui lòng nhập đầy đủ email và mật khẩu" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail, isDeleted: false });
    if (!user) {
      return res.status(401).json({ error: "Email hoặc mật khẩu không đúng" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ error: "Tài khoản của bạn đã bị khóa" });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Email hoặc mật khẩu không đúng" });
    }

    const token = signToken(user);
    return res.status(200).json({
      message: "Đăng nhập thành công",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/users/user-info (Đã đăng nhập)
const getUserInfo = async (req, res, next) => {
  try {
    return res.status(200).json({
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/users/profile (Đã đăng nhập)
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ error: "Họ tên không được để trống" });
      }
      updates.name = trimmedName;
    }
    if (phone !== undefined) {
      updates.phone = String(phone).trim();
    }
    if (address !== undefined) {
      updates.address = String(address).trim();
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    return res.status(200).json({
      message: "Cập nhật hồ sơ thành công",
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/users/password (Đã đăng nhập)
const changePassword = async (req, res, next) => {
  try {
    const oldPassword = req.body?.oldPassword ?? req.body?.currentPassword;
    const newPassword = req.body?.newPassword;

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ error: "Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới" });
    }
    if (String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ error: "Mật khẩu mới phải có ít nhất 6 ký tự" });
    }

    const user = await User.findOne({ _id: req.user._id, isDeleted: false });
    if (!user) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    const isMatch = await bcrypt.compare(String(oldPassword), user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Mật khẩu cũ không đúng" });
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    await user.save();

    return res.status(200).json({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    return next(error);
  }
};

// GET /api/users (Admin)
const getUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query || {};
    const filter = { isDeleted: false };

    if (role && ["user", "admin"].includes(String(role))) {
      filter.role = String(role);
    }
    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/users/:id (Admin - khóa hoặc mở khóa)
const toggleBlockUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID người dùng không hợp lệ" });
    }
    if (String(req.user._id) === String(id)) {
      return res
        .status(400)
        .json({ error: "Không thể tự khóa tài khoản của chính mình" });
    }

    const user = await User.findOne({ _id: id, isDeleted: false });
    if (!user) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    const nextBlocked =
      typeof req.body?.isBlocked === "boolean"
        ? req.body.isBlocked
        : !user.isBlocked;

    user.isBlocked = nextBlocked;
    await user.save();

    return res.status(200).json({
      message: user.isBlocked ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// PATCH /api/users/:id (Admin - xóa mềm)
const softDeleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID người dùng không hợp lệ" });
    }
    if (String(req.user._id) === String(id)) {
      return res
        .status(400)
        .json({ error: "Không thể tự xóa tài khoản của chính mình" });
    }

    const user = await User.findOne({ _id: id, isDeleted: false });
    if (!user) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    user.isDeleted = true;
    await user.save();

    return res.status(200).json({
      message: "Đã xóa người dùng",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  signToken, sanitizeUser,
  signup,
  login,
  getUserInfo,
  updateProfile,
  changePassword,
  getUsers,
  toggleBlockUser,
  softDeleteUser,
};

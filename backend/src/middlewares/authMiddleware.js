const jwt = require("jsonwebtoken");
const config = require("../config");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Không tìm thấy token xác thực" });
    }

    if (!config.JWT_SECRET) {
      return res
        .status(500)
        .json({ error: "Thiếu cấu hình JWT_SECRET trên máy chủ" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, config.JWT_SECRET);

    const user = await User.findById(decoded.id || decoded._id).select("-password");
    if (!user || user.isDeleted || (decoded.version || 0) !== (user.authVersion || 0)) {
      return res.status(401).json({ error: "Tài khoản không tồn tại" });
    }
    if (user.isBlocked) {
      return res.status(403).json({ error: "Tài khoản đã bị khóa" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Bạn không có quyền quản trị viên" });
  }
  return next();
};

module.exports = {
  verifyToken,
  isAdmin,
};

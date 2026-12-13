const notFound = (req, res) => {
  res.status(404).json({ error: `Không tìm thấy đường dẫn: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // Lỗi ObjectId không hợp lệ của Mongoose
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Mã định danh (ID) không hợp lệ" });
  }

  // Lỗi trùng khóa duy nhất (email, slug, review unique...)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return res.status(400).json({
      error: field ? `Giá trị của '${field}' đã tồn tại` : "Dữ liệu đã tồn tại",
    });
  }

  // Lỗi validate schema của Mongoose
  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors || {})[0]?.message;
    return res.status(400).json({ error: firstMsg || "Dữ liệu không hợp lệ" });
  }

  // Lỗi upload Multer
  if (err.name === "MulterError") {
    return res.status(400).json({ error: `Lỗi tải ảnh: ${err.message}` });
  }

  const statusCode =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : err.statusCode || 500;

  return res.status(statusCode).json({
    error: err.message || "Lỗi hệ thống máy chủ",
  });
};

module.exports = {
  notFound,
  errorHandler,
};

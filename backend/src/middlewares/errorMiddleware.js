const notFound = (req, res, next) => {
  res.status(404).json({ error: `Không tìm thấy đường dẫn: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Lỗi hệ thống máy chủ",
  });
};

module.exports = {
  notFound,
  errorHandler,
};


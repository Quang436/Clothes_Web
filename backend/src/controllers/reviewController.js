// Phụ trách: Dương
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  getProductReviews: notImplemented("GET /api/products/:id/reviews"),
  createProductReview: notImplemented("POST /api/products/:id/reviews"),
  deleteReview: notImplemented("DELETE /api/reviews/:id"),
};


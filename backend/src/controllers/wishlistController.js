// Phụ trách: Dương
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  getWishlist: notImplemented("GET /api/wishlist"),
  addToWishlist: notImplemented("POST /api/wishlist/:productId"),
  removeFromWishlist: notImplemented("DELETE /api/wishlist/:productId"),
};


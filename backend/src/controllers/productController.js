// Phụ trách: Dương
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  getProducts: notImplemented("GET /api/products"),
  getProductById: notImplemented("GET /api/products/:id"),
  createProduct: notImplemented("POST /api/products"),
  updateProduct: notImplemented("PUT /api/products/:id"),
  softDeleteProduct: notImplemented("PATCH /api/products/:id"),
  hardDeleteProduct: notImplemented("DELETE /api/products/:id"),
};


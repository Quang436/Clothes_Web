// Phụ trách: Dương
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  getCategories: notImplemented("GET /api/categories"),
  createCategory: notImplemented("POST /api/categories"),
  updateCategory: notImplemented("PUT /api/categories/:id"),
  deleteCategory: notImplemented("DELETE /api/categories/:id"),
};


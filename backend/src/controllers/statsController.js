// Phụ trách: Dương
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  getAdminStats: notImplemented("GET /api/admin/stats"),
};


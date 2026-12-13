// Phụ trách: Quang
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  signup: notImplemented("POST /api/users/signup"),
  login: notImplemented("POST /api/users/login"),
  getUserInfo: notImplemented("GET /api/users/user-info"),
  updateProfile: notImplemented("PUT /api/users/profile"),
  changePassword: notImplemented("PUT /api/users/password"),
  getUsers: notImplemented("GET /api/users"),
  toggleBlockUser: notImplemented("PUT /api/users/:id"),
  softDeleteUser: notImplemented("PATCH /api/users/:id"),
};


const express = require("express");
const userController = require("../controllers/userController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Công khai
router.post("/signup", userController.signup);
router.post("/login", userController.login);

// Đã đăng nhập (khai báo trước /:id)
router.get("/user-info", verifyToken, userController.getUserInfo);
router.put("/profile", verifyToken, userController.updateProfile);
router.put("/password", verifyToken, userController.changePassword);

// Admin
router.get("/", verifyToken, isAdmin, userController.getUsers);
router.put("/:id", verifyToken, isAdmin, userController.toggleBlockUser);
router.patch("/:id", verifyToken, isAdmin, userController.softDeleteUser);

module.exports = router;


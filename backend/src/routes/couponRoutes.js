const express = require("express");
const couponController = require("../controllers/couponController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Khách hàng đã đăng nhập kiểm tra mã giảm giá ở trang thanh toán
router.post("/validate", verifyToken, couponController.validateCoupon);

// Admin quản lý mã giảm giá
router.get("/", verifyToken, isAdmin, couponController.getCoupons);
router.post("/", verifyToken, isAdmin, couponController.createCoupon);
router.put("/:id", verifyToken, isAdmin, couponController.updateCoupon);
router.delete("/:id", verifyToken, isAdmin, couponController.deleteCoupon);

module.exports = router;


const express = require("express");
const productController = require("../controllers/productController");
const reviewController = require("../controllers/reviewController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/upload");

const router = express.Router();

// Công khai
router.get("/", productController.getProducts);
router.get("/:id/reviews", reviewController.getProductReviews);
router.get("/:id", productController.getProductById);

// Đã đăng nhập (đánh giá sản phẩm)
router.post("/:id/reviews", verifyToken, upload.single("image"), reviewController.createProductReview);

// Admin
router.post("/", verifyToken, isAdmin, upload.single("image"), productController.createProduct);
router.put("/:id", verifyToken, isAdmin, upload.single("image"), productController.updateProduct);
router.patch("/:id", verifyToken, isAdmin, productController.softDeleteProduct);
router.delete("/:id", verifyToken, isAdmin, productController.hardDeleteProduct);

module.exports = router;


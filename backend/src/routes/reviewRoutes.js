const express = require("express");
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/recent", reviewController.getRecentReviews);

// Chủ đánh giá hoặc admin (kiểm tra quyền chi tiết trong controller)
router.delete("/:id", verifyToken, reviewController.deleteReview);

module.exports = router;


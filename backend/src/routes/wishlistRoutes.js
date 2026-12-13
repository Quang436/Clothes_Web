const express = require("express");
const wishlistController = require("../controllers/wishlistController");
const { verifyToken } = require("../middlewares/authMiddleware");

const router = express.Router();

// Đã đăng nhập
router.get("/", verifyToken, wishlistController.getWishlist);
router.post("/:productId", verifyToken, wishlistController.addToWishlist);
router.delete("/:productId", verifyToken, wishlistController.removeFromWishlist);

module.exports = router;


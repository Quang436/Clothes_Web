const express = require("express");
const statsController = require("../controllers/statsController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Admin
router.get("/stats", verifyToken, isAdmin, statsController.getAdminStats);

module.exports = router;


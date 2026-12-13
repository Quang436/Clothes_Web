const express = require("express");
const optionsController = require("../controllers/optionsController");

const router = express.Router();

// Công khai
router.get("/", optionsController.getOptions);

module.exports = router;


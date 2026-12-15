const express = require("express");
const invoiceController = require("../controllers/invoiceController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Đã đăng nhập (khai báo /my trước /:id)
router.post("/", verifyToken, invoiceController.createInvoice);
router.get("/my", verifyToken, invoiceController.getMyInvoices);
router.get("/payment-options", verifyToken, invoiceController.getPaymentOptions);
router.put("/:id/pay", verifyToken, invoiceController.markInvoicePaid);
router.put("/:id/cancel", verifyToken, invoiceController.cancelInvoice);

// Admin
router.get("/", verifyToken, isAdmin, invoiceController.getInvoices);
router.get("/:id", verifyToken, isAdmin, invoiceController.getInvoiceById);
router.put("/:id", verifyToken, isAdmin, invoiceController.updateInvoiceStatus);

module.exports = router;


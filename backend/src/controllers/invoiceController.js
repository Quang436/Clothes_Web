// Phụ trách: Quang
const notImplemented = (name) => (req, res) => {
  res.status(501).json({ error: `Chức năng ${name} chưa được triển khai` });
};

module.exports = {
  createInvoice: notImplemented("POST /api/invoices"),
  getMyInvoices: notImplemented("GET /api/invoices/my"),
  markInvoicePaid: notImplemented("PUT /api/invoices/:id/pay"),
  cancelInvoice: notImplemented("PUT /api/invoices/:id/cancel"),
  getInvoices: notImplemented("GET /api/invoices"),
  getInvoiceById: notImplemented("GET /api/invoices/:id"),
  updateInvoiceStatus: notImplemented("PUT /api/invoices/:id"),
};


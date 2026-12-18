const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const config = require("./config");

const userRouter = require("./routes/userRouter");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const optionsRouter = require("./routes/optionsRouter");
const invoiceRoutes = require("./routes/invoiceRoutes");
const { stripeWebhook } = require("./controllers/invoiceController");
const reviewRoutes = require("./routes/reviewRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const statsRoutes = require("./routes/statsRoutes");
const couponRoutes = require("./routes/couponRoutes");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");

const app = express();

// CORS
const allowedOrigins = config.CLIENT_URL.split(",").map((origin) => origin.trim());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS: Origin không được phép"));
    },
    credentials: true,
  })
);

// Middlewares
app.use(morgan("dev"));
// Stripe xác minh chữ ký trên nội dung gốc, trước khi Express phân tích JSON.
app.post("/api/invoices/stripe-webhook", express.raw({ type: "application/json" }), stripeWebhook);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder cho ảnh upload
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "clothes-web-backend" });
});

app.use("/api", require("./services/activity").audit);
app.use("/api/store", require("./routes/store"));
// Routes
app.use("/api/access", require("./routes/access"));
app.use("/api/users", userRouter);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/options", optionsRouter);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/admin", statsRoutes);
app.use("/api/coupons", couponRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

module.exports = app;


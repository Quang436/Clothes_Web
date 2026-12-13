/**
 * Script khởi tạo dữ liệu mẫu (Phụ trách: Dương)
 * Mục tiêu ngày 1: 4 danh mục, 20 sản phẩm quần áo, 1 tài khoản admin
 * Chạy: npm run seed
 */
require("dotenv").config();
const mongoose = require("mongoose");
const config = require("./src/config");
const connectDB = require("./src/config/database");

const User = require("./src/models/User");
const Category = require("./src/models/Category");
const Product = require("./src/models/Product");

const seed = async () => {
  try {
    await connectDB(config.MONGO_URI);
    console.log("Sẵn sàng seed dữ liệu cho:", {
      models: [User.modelName, Category.modelName, Product.modelName],
    });
    // TODO (Dương): Thêm dữ liệu mẫu cho 4 danh mục, 20 sản phẩm và 1 tài khoản admin
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();


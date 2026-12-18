const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    sizes: [
      {
        type: String,
        trim: true,
      },
    ],
    color: {
      type: String,
      trim: true,
      default: "",
    },
    ageGroup: {
      type: String,
      trim: true,
      default: "",
    },
    sizeStock: { type: Map, of: Number },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// 1. Compound Index theo quy tắc ESR (Equality - Sort - Range) cho lọc danh mục + khoảng giá / sắp xếp giá
productSchema.index({ isDeleted: 1, category: 1, price: 1 }, { name: "idx_active_category_price" });

// 2. Compound Index cho trang Shop mặc định (sắp xếp mới nhất, loại bỏ in-memory SORT)
productSchema.index({ isDeleted: 1, createdAt: -1 }, { name: "idx_active_newest" });

// 3. Compound Index cho sắp xếp theo đánh giá cao nhất
productSchema.index({ isDeleted: 1, averageRating: -1 }, { name: "idx_active_rating" });

// 4. Compound Index hỗ trợ bộ lọc màu sắc và độ tuổi
productSchema.index({ isDeleted: 1, color: 1, ageGroup: 1 }, { name: "idx_active_color_age" });

// 5. Text Index có trọng số cho tìm kiếm toàn văn trên tên, thương hiệu và mô tả
productSchema.index(
  { name: "text", brand: "text", description: "text" },
  {
    weights: { name: 10, brand: 5, description: 2 },
    default_language: "none",
    name: "idx_product_text_search",
  }
);

module.exports = mongoose.model("Product", productSchema);
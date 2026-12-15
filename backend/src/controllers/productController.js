const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");

// GET /api/products?name=&category=&size=&minPrice=&maxPrice=&page=&limit=&sort=
const getProducts = async (req, res) => {
  try {
    const {
      name,
      category,
      size,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sort = "newest",
    } = req.query;

    const filter = { isDeleted: false };

    // Tìm kiếm theo tên sản phẩm (escape ký tự regex đặc biệt để tránh lỗi 500)
    if (name && name.trim()) {
      const escapedName = name
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: escapedName, $options: "i" };
    }

    // Lọc theo danh mục (hỗ trợ cả ObjectId lẫn slug)
    if (category && category.trim()) {
      const catValue = category.trim();
      if (mongoose.Types.ObjectId.isValid(catValue)) {
        filter.category = catValue;
      } else {
        const foundCategory = await Category.findOne({
          slug: catValue.toLowerCase(),
        });
        if (!foundCategory) {
          return res.json({
            products: [],
            total: 0,
            page: 1,
            limit: Number(limit) || 12,
            totalPages: 0,
          });
        }
        filter.category = foundCategory._id;
      }
    }

    // Lọc theo size
    if (size && size.trim()) {
      filter.sizes = size.trim();
    }

    // Lọc theo khoảng giá
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== "" && !isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== "" && !isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    // Sắp xếp
    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "rating") sortOption = { averageRating: -1 };

    // Phân trang
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    return res.json({
      products,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// GET /api/products/:id (Công khai)
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false }).populate(
      "category",
      "name slug"
    );

    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    return res.json(product);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Các hàm Admin sẽ hoàn thiện ở Ngày 2
const createProduct = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

const updateProduct = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

const softDeleteProduct = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

const hardDeleteProduct = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  hardDeleteProduct,
};
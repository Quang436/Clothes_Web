const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const toSlug = (str) =>
  String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

// GET /api/categories (Công khai)
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.json(categories);
  } catch (error) {
    return next(error);
  }
};

// POST /api/categories (Admin)
const createCategory = async (req, res, next) => {
  try {
    const { name, slug } = req.body || {};
    const trimmedName = String(name || "").trim();
    if (!trimmedName) {
      return res.status(400).json({ error: "Vui lòng nhập tên danh mục" });
    }

    const finalSlug = toSlug(slug || trimmedName);
    if (!finalSlug) {
      return res.status(400).json({ error: "Slug danh mục không hợp lệ" });
    }

    const existing = await Category.findOne({ slug: finalSlug });
    if (existing) {
      return res.status(400).json({ error: "Slug danh mục đã tồn tại" });
    }

    const category = await Category.create({
      name: trimmedName,
      slug: finalSlug,
    });

    return res.status(201).json(category);
  } catch (error) {
    return next(error);
  }
};

// PUT /api/categories/:id (Admin)
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID danh mục không hợp lệ" });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ error: "Không tìm thấy danh mục" });
    }

    const { name, slug } = req.body || {};
    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ error: "Tên danh mục không được để trống" });
      }
      category.name = trimmedName;
    }

    if (slug !== undefined && String(slug).trim()) {
      const finalSlug = toSlug(slug);
      if (!finalSlug) {
        return res.status(400).json({ error: "Slug danh mục không hợp lệ" });
      }
      const duplicate = await Category.findOne({
        slug: finalSlug,
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(400).json({ error: "Slug danh mục đã tồn tại" });
      }
      category.slug = finalSlug;
    } else if (name !== undefined && slug === undefined) {
      const autoSlug = toSlug(category.name);
      const duplicate = await Category.findOne({
        slug: autoSlug,
        _id: { $ne: id },
      });
      if (autoSlug && !duplicate) {
        category.slug = autoSlug;
      }
    }

    await category.save();
    return res.status(200).json(category);
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/categories/:id (Admin)
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID danh mục không hợp lệ" });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ error: "Không tìm thấy danh mục" });
    }

    const productCount = await Product.countDocuments({
      category: id,
      isDeleted: false,
    });
    if (productCount > 0) {
      return res.status(400).json({
        error: `Không thể xóa danh mục đang có ${productCount} sản phẩm hoạt động`,
      });
    }

    await Category.findByIdAndDelete(id);
    return res.status(200).json({ message: "Đã xóa danh mục thành công" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

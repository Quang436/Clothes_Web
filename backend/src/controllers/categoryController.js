const Category = require("../models/Category");

// GET /api/categories (Công khai)
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Các hàm Admin sẽ hoàn thiện ở Ngày 2
const createCategory = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

const updateCategory = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

const deleteCategory = async (req, res) => {
  return res.status(501).json({ error: "Chức năng đang phát triển (Ngày 2)" });
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
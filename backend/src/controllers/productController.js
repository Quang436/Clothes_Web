const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Review = require("../models/Review");

// Giữ tìm kiếm tiếng Việt không dấu ngay trong truy vấn, trước khi phân trang.
const vietnameseLetters = {
  a: "[aàáảãạăằắẳẵặâầấẩẫậ]",
  d: "[dđ]",
  e: "[eèéẻẽẹêềếểễệ]",
  i: "[iìíỉĩị]",
  o: "[oòóỏõọôồốổỗộơờớởỡợ]",
  u: "[uùúủũụưừứửữự]",
  y: "[yỳýỷỹỵ]",
};

const productNamePattern = (name) =>
  name.trim().toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[adeiouy]/g, (letter) => vietnameseLetters[letter]);

const parseSizes = (rawSizes) => {
  if (Array.isArray(rawSizes)) {
    return rawSizes.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof rawSizes === "string") {
    const trimmed = rawSizes.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch {
        // fallback sang tách theo dấu phẩy
      }
    }
    return trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

// GET /api/products?name=&category=&size=&color=&ageGroup=&minPrice=&maxPrice=&page=&limit=&sort=
const getProducts = async (req, res) => {
  try {
    const {
      name,
      category,
      size,
      color,
      ageGroup,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sort = "newest",
    } = req.query;

    const filter = { isDeleted: false };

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

    // Lọc theo màu sắc
    if (color && color.trim()) {
      filter.color = color.trim();
    }

    // Lọc theo độ tuổi
    if (ageGroup && ageGroup.trim()) {
      filter.ageGroup = ageGroup.trim();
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

    const search = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
    let projection;
    if (search) {
      const pattern = { $regex: productNamePattern(search), $options: "i" };
      const phrase = search.includes(" ");
      // Prefer a matching product name over incidental mentions in descriptions.
      if (phrase && await Product.exists({ ...filter, name: pattern })) {
        filter.name = pattern;
      }

      const text = { $search: phrase ? '"' + search.replace(/"/g, " ") + '"' : search };
      if (await Product.exists({ ...filter, $text: text })) {
        filter.$text = text;
        if (!req.query.sort) {
          projection = { score: { $meta: "textScore" } };
          sortOption = { score: { $meta: "textScore" }, createdAt: -1 };
        }
      } else if (!filter.name) {
        // Partial words and Vietnamese spelling variants missing from the text index.
        filter.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }];
      }
    }

    // Keep pages stable when several products have the same score or price.
    sortOption._id = -1;

    const [products, total] = await Promise.all([
      Product.find(filter, projection)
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

// POST /api/products (Admin - multipart có ảnh hoặc URL ảnh)
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      brand,
      price,
      description = "",
      category,
      sizes,
      color = "",
      ageGroup = "",
      quantity = 0,
    } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập tên sản phẩm" });
    }
    if (!brand || !String(brand).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập thương hiệu sản phẩm" });
    }

    const numericPrice = Number(price);
    if (price === undefined || price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ error: "Giá sản phẩm không hợp lệ" });
    }

    const numericQty = Number(quantity);
    if (Number.isNaN(numericQty) || numericQty < 0) {
      return res.status(400).json({ error: "Số lượng tồn kho không hợp lệ" });
    }

    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ error: "Danh mục sản phẩm không hợp lệ" });
    }
    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
      return res.status(404).json({ error: "Không tìm thấy danh mục sản phẩm" });
    }

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : String(req.body?.image || "").trim();

    if (!imagePath) {
      return res.status(400).json({ error: "Vui lòng tải lên ảnh hoặc nhập URL ảnh sản phẩm" });
    }

    const parsedSizes = parseSizes(sizes);

    const created = await Product.create({
      name: String(name).trim(),
      brand: String(brand).trim(),
      price: numericPrice,
      description: String(description || "").trim(),
      image: imagePath,
      category: existingCategory._id,
      sizes: parsedSizes.length > 0 ? parsedSizes : ["M", "L"],
      color: String(color || "").trim(),
      ageGroup: String(ageGroup || "").trim(),
      quantity: Math.floor(numericQty),
    });

    const populated = await Product.findById(created._id).populate("category", "name slug");
    return res.status(201).json(populated);
  } catch (error) {
    return next(error);
  }
};

// PUT /api/products/:id (Admin - sửa sản phẩm, hỗ trợ đổi ảnh)
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false });
    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    const {
      name,
      brand,
      price,
      description,
      category,
      sizes,
      color,
      ageGroup,
      quantity,
    } = req.body || {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ error: "Tên sản phẩm không được để trống" });
      }
      product.name = trimmedName;
    }

    if (brand !== undefined) {
      const trimmedBrand = String(brand).trim();
      if (!trimmedBrand) {
        return res.status(400).json({ error: "Thương hiệu không được để trống" });
      }
      product.brand = trimmedBrand;
    }

    if (price !== undefined && price !== "") {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ error: "Giá sản phẩm không hợp lệ" });
      }
      product.price = numericPrice;
    }

    if (quantity !== undefined && quantity !== "") {
      const numericQty = Number(quantity);
      if (Number.isNaN(numericQty) || numericQty < 0) {
        return res.status(400).json({ error: "Số lượng tồn kho không hợp lệ" });
      }
      if (!product.sizeStock) product.quantity = Math.floor(numericQty);
    }

    if (description !== undefined) {
      product.description = String(description).trim();
    }

    if (category !== undefined && category !== "") {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ error: "Danh mục sản phẩm không hợp lệ" });
      }
      const existingCategory = await Category.findById(category);
      if (!existingCategory) {
        return res.status(404).json({ error: "Không tìm thấy danh mục sản phẩm" });
      }
      product.category = existingCategory._id;
    }

    if (sizes !== undefined) {
      if (product.sizeStock && JSON.stringify(product.sizes) !== JSON.stringify(parseSizes(sizes))) return res.status(400).json({error:"Không thể thay đổi danh sách cỡ đã phân kho."});
      product.sizes = parseSizes(sizes);
    }

    if (color !== undefined) {
      product.color = String(color).trim();
    }

    if (ageGroup !== undefined) {
      product.ageGroup = String(ageGroup).trim();
    }

    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    } else if (req.body?.image && String(req.body.image).trim()) {
      product.image = String(req.body.image).trim();
    }

    await product.save();
    const populated = await Product.findById(product._id).populate("category", "name slug");
    return res.status(200).json(populated);
  } catch (error) {
    return next(error);
  }
};

// PATCH /api/products/:id (Admin - xóa mềm)
const softDeleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false });
    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    product.isDeleted = true;
    await product.save();

    return res.status(200).json({
      message: "Đã xóa sản phẩm",
      product,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/products/:id (Admin - xóa hẳn)
const hardDeleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    await Review.deleteMany({ product: id });

    return res.status(200).json({
      message: "Đã xóa vĩnh viễn sản phẩm",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  hardDeleteProduct,
};

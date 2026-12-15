const Category = require("../models/Category");
const Product = require("../models/Product");

// GET /api/options (Công khai)
const getOptions = async (req, res) => {
  try {
    const [categories, sizes, brands, priceStats] = await Promise.all([
      Category.find().select("name slug").sort({ name: 1 }),
      Product.distinct("sizes", { isDeleted: false }),
      Product.distinct("brand", { isDeleted: false }),
      Product.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: null,
            minPrice: { $min: "$price" },
            maxPrice: { $max: "$price" },
          },
        },
      ]),
    ]);

    const minPrice = priceStats[0]?.minPrice ?? 0;
    const maxPrice = priceStats[0]?.maxPrice ?? 0;

    return res.json({
      categories,
      sizes: sizes.sort(),
      brands: brands.sort(),
      minPrice,
      maxPrice,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOptions,
};
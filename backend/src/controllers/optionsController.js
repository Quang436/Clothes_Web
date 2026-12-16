const Category = require("../models/Category");
const Product = require("../models/Product");

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const AGE_GROUP_ORDER = ["Dưới 18", "18 - 25", "26 - 35", "Trên 35"];

const sortByOrder = (list, order) =>
  [...list]
    .filter((v) => v && String(v).trim())
    .sort((a, b) => {
      const idxA = order.indexOf(String(a));
      const idxB = order.indexOf(String(b));
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return String(a).localeCompare(String(b), "vi", { numeric: true });
    });

const sortSizes = (sizes) =>
  [...sizes].sort((a, b) => {
    const idxA = SIZE_ORDER.indexOf(String(a).toUpperCase());
    const idxB = SIZE_ORDER.indexOf(String(b).toUpperCase());
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return String(a).localeCompare(String(b), undefined, { numeric: true });
  });

// GET /api/options (Công khai)
const getOptions = async (req, res) => {
  try {
    const [categories, sizes, colors, ageGroups, brands, priceStats] = await Promise.all([
      Category.find().select("name slug").sort({ name: 1 }),
      Product.distinct("sizes", { isDeleted: false }),
      Product.distinct("color", { isDeleted: false }),
      Product.distinct("ageGroup", { isDeleted: false }),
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
      sizes: sortSizes(sizes),
      colors: colors
        .filter((c) => c && String(c).trim())
        .sort((a, b) => String(a).localeCompare(String(b), "vi")),
      ageGroups: sortByOrder(ageGroups, AGE_GROUP_ORDER),
      brands: [...brands].sort((a, b) => String(a).localeCompare(String(b))),
      minPrice,
      maxPrice,
      priceRange: {
        min: minPrice,
        max: maxPrice,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOptions,
};

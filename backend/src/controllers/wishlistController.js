const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

const loadPopulatedWishlist = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "wishlist",
    match: { isDeleted: false },
    populate: { path: "category", select: "name slug" },
  });

  if (!user || !Array.isArray(user.wishlist)) {
    return [];
  }
  return user.wishlist.filter(Boolean);
};

// GET /api/wishlist (Đã đăng nhập)
const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await loadPopulatedWishlist(req.user._id);
    return res.status(200).json({ wishlist });
  } catch (error) {
    return next(error);
  }
};

// POST /api/wishlist/:productId (Đã đăng nhập)
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({ _id: productId, isDeleted: false });
    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { wishlist: product._id } }
    );

    const wishlist = await loadPopulatedWishlist(req.user._id);
    return res.status(200).json({
      message: "Đã thêm vào danh sách yêu thích",
      wishlist,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/wishlist/:productId (Đã đăng nhập)
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $pull: { wishlist: new mongoose.Types.ObjectId(productId) } }
    );

    const wishlist = await loadPopulatedWishlist(req.user._id);
    return res.status(200).json({
      message: "Đã xóa khỏi danh sách yêu thích",
      wishlist,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};

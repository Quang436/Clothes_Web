const mongoose = require("mongoose");
const Review = require("../models/Review");
const Product = require("../models/Product");

const recalculateProductRating = async (productId) => {
  const objectId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    {
      $group: {
        _id: "$product",
        numReviews: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  const numReviews = stats[0]?.numReviews || 0;
  const averageRating = stats[0]?.averageRating
    ? Math.round(stats[0].averageRating * 10) / 10
    : 0;

  await Product.updateOne(
    { _id: objectId },
    { $set: { numReviews, averageRating } }
  );

  return { averageRating, numReviews };
};

// GET /api/reviews/recent
const getRecentReviews = async (req, res, next) => {
  try {
    const reviews = await Review.aggregate([
      { $match: { comment: /\S/ } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $lookup: { from: "products", localField: "product", foreignField: "_id", as: "item" } },
      { $match: { "item.isDeleted": false } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "author" } },
      { $match: { "author.isDeleted": false, "author.role": "user" } },
      { $limit: 16 },
      { $project: { comment: 1, rating: 1, author: { $first: "$author.name" } } },
    ]);
    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id/reviews (Công khai)
const getProductReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const reviews = await Review.find({ product: id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ reviews });
  } catch (error) {
    return next(error);
  }
};

// POST /api/products/:id/reviews (Đã đăng nhập)
const createProductReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false });
    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ error: "Điểm đánh giá phải là số nguyên từ 1 đến 5 sao" });
    }

    const existing = await Review.findOne({
      user: req.user._id,
      product: product._id,
    });
    if (existing) {
      return res
        .status(400)
        .json({ error: "Bạn đã đánh giá sản phẩm này trước đó" });
    }

    const review = await Review.create({
      user: req.user._id,
      product: product._id,
      rating,
      comment,
      image: req.file ? "/uploads/"+req.file.filename : undefined,
    });
    await require("../services/activity").notify("admin","Đánh giá mới · "+product.name,"/admin/tools?tab=reviews");

    const populated = await Review.findById(review._id).populate(
      "user",
      "name email"
    );
    const ratingStats = await recalculateProductRating(product._id);

    return res.status(201).json({
      message: "Gửi đánh giá thành công",
      review: populated,
      ...ratingStats,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ error: "Bạn đã đánh giá sản phẩm này trước đó" });
    }
    return next(error);
  }
};

// DELETE /api/reviews/:id (Chủ đánh giá hoặc admin)
const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID đánh giá không hợp lệ" });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ error: "Không tìm thấy đánh giá" });
    }

    const isOwner = String(review.user) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ error: "Bạn không có quyền xóa đánh giá này" });
    }

    const productId = review.product;
    await Review.findByIdAndDelete(id);
    const ratingStats = await recalculateProductRating(productId);

    return res.status(200).json({
      message: "Đã xóa đánh giá",
      ...ratingStats,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getRecentReviews,
  getProductReviews,
  createProductReview,
  deleteReview,
};

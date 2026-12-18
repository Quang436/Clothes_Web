const Invoice = require("../models/Invoice");
const Product = require("../models/Product");
const User = require("../models/User");

const REVENUE_STATUSES = ["paid", "shipped", "completed"];

// GET /api/admin/stats (Admin)
const getAdminStats = async (req, res, next) => {
  try {
    const [
      statusAgg,
      revenueAgg,
      topProductsAgg,
      revenueByDateAgg,
      totalProducts,
      totalUsers,
    ] = await Promise.all([
      Invoice.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Invoice.aggregate([
        {
          $match: {
            isDeleted: false,
            status: { $in: REVENUE_STATUSES },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),
      Invoice.aggregate([
        {
          $match: {
            isDeleted: false,
            status: { $ne: "cancelled" },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product.id",
            name: { $first: "$items.product.name" },
            totalSold: { $sum: "$items.quantity" },
            revenue: {
              $sum: { $multiply: ["$items.product.price", "$items.quantity"] },
            },
          },
        },
        { $sort: { totalSold: -1, revenue: -1 } },
        { $limit: 5 },
      ]),
      Invoice.aggregate([
        {
          $match: {
            isDeleted: false,
            status: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            revenue: {
              $sum: {
                $cond: [
                  { $in: ["$status", REVENUE_STATUSES] },
                  "$totalAmount",
                  0,
                ],
              },
            },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      Product.countDocuments({ isDeleted: false }),
      User.countDocuments({ isDeleted: false, role: "user" }),
    ]);

    const ordersByStatus = {
      pending: 0,
      confirmed: 0,
      paid: 0,
      shipped: 0,
      completed: 0,
      cancelled: 0,
    };

    let totalOrders = 0;
    for (const row of statusAgg) {
      if (row._id in ordersByStatus) {
        ordersByStatus[row._id] = row.count;
      }
      totalOrders += row.count;
    }

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    const topProducts = topProductsAgg.map((item) => ({
      productId: String(item._id),
      name: item.name || "Sản phẩm",
      totalSold: item.totalSold,
      revenue: item.revenue,
    }));

    const revenueByDate = revenueByDateAgg.map((row) => ({
      date: row._id,
      revenue: row.revenue,
      orders: row.orders,
    }));

    return res.status(200).json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUsers,
      ordersByStatus,
      topProducts,
      revenueByDate,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAdminStats,
};

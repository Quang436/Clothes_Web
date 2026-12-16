const mongoose = require("mongoose");
const Coupon = require("../models/Coupon");

const normalizeCode = (code) => String(code || "").trim().toUpperCase();

const computeDiscount = (coupon, subtotal) => {
  const numericSubtotal = Number(subtotal) || 0;
  let discount = 0;

  if (coupon.discountType === "percent") {
    discount = Math.round((numericSubtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = Math.round(coupon.discountValue);
  }

  return Math.max(0, Math.min(discount, numericSubtotal));
};

const evaluateCoupon = async (rawCode, subtotal) => {
  const code = normalizeCode(rawCode);
  if (!code) {
    return { error: "Vui lòng nhập mã giảm giá", statusCode: 400 };
  }

  const coupon = await Coupon.findOne({ code });
  if (!coupon) {
    return { error: "Mã giảm giá không tồn tại", statusCode: 404 };
  }
  if (!coupon.isActive) {
    return { error: "Mã giảm giá đang tạm ngưng hoạt động", statusCode: 400 };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { error: "Mã giảm giá đã hết hạn sử dụng", statusCode: 400 };
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { error: "Mã giảm giá đã hết lượt sử dụng", statusCode: 400 };
  }

  const numericSubtotal = Number(subtotal);
  if (Number.isNaN(numericSubtotal) || numericSubtotal < 0) {
    return { error: "Giá trị đơn hàng không hợp lệ", statusCode: 400 };
  }
  if (coupon.minOrderAmount > 0 && numericSubtotal < coupon.minOrderAmount) {
    return {
      error: `Đơn hàng tối thiểu ${coupon.minOrderAmount.toLocaleString("vi-VN")} đ để dùng mã này`,
      statusCode: 400,
    };
  }

  const discountAmount = computeDiscount(coupon, numericSubtotal);
  const finalTotal = Math.max(0, numericSubtotal - discountAmount);

  return { coupon, discountAmount, finalTotal };
};

// POST /api/coupons/validate (Đã đăng nhập)
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body || {};
    const result = await evaluateCoupon(code, subtotal);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    return res.status(200).json({
      message: "Áp dụng mã giảm giá thành công",
      coupon: {
        _id: result.coupon._id,
        code: result.coupon.code,
        description: result.coupon.description,
        discountType: result.coupon.discountType,
        discountValue: result.coupon.discountValue,
        minOrderAmount: result.coupon.minOrderAmount,
        maxDiscount: result.coupon.maxDiscount,
      },
      discountAmount: result.discountAmount,
      finalTotal: result.finalTotal,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/coupons (Admin)
const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return res.status(200).json({ coupons });
  } catch (error) {
    return next(error);
  }
};

// POST /api/coupons (Admin)
const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      description = "",
      discountType,
      discountValue,
      minOrderAmount = 0,
      maxDiscount = 0,
      usageLimit = 0,
      expiresAt = null,
      isActive = true,
    } = req.body || {};

    const normalized = normalizeCode(code);
    if (!normalized || !/^[A-Z0-9_-]{3,30}$/.test(normalized)) {
      return res.status(400).json({
        error: "Mã giảm giá gồm 3–30 ký tự chữ in hoa, số, gạch ngang hoặc gạch dưới",
      });
    }
    if (!["percent", "fixed"].includes(discountType)) {
      return res
        .status(400)
        .json({ error: "Loại giảm giá phải là 'percent' hoặc 'fixed'" });
    }

    const numericValue = Number(discountValue);
    if (Number.isNaN(numericValue) || numericValue <= 0) {
      return res.status(400).json({ error: "Giá trị giảm phải lớn hơn 0" });
    }
    if (discountType === "percent" && numericValue > 100) {
      return res
        .status(400)
        .json({ error: "Giảm theo phần trăm không được vượt quá 100%" });
    }

    const existing = await Coupon.findOne({ code: normalized });
    if (existing) {
      return res.status(400).json({ error: `Mã giảm giá "${normalized}" đã tồn tại` });
    }

    const coupon = await Coupon.create({
      code: normalized,
      description: String(description || "").trim(),
      discountType,
      discountValue: numericValue,
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscount: Math.max(0, Number(maxDiscount) || 0),
      usageLimit: Math.max(0, Math.floor(Number(usageLimit) || 0)),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      message: "Tạo mã giảm giá thành công",
      coupon,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/coupons/:id (Admin)
const updateCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID mã giảm giá không hợp lệ" });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({ error: "Không tìm thấy mã giảm giá" });
    }

    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      expiresAt,
      isActive,
    } = req.body || {};

    if (code !== undefined) {
      const normalized = normalizeCode(code);
      if (!normalized || !/^[A-Z0-9_-]{3,30}$/.test(normalized)) {
        return res.status(400).json({ error: "Định dạng mã giảm giá không hợp lệ" });
      }
      const dup = await Coupon.findOne({ code: normalized, _id: { $ne: id } });
      if (dup) {
        return res.status(400).json({ error: `Mã giảm giá "${normalized}" đã tồn tại` });
      }
      coupon.code = normalized;
    }

    if (description !== undefined) coupon.description = String(description).trim();
    if (discountType !== undefined) {
      if (!["percent", "fixed"].includes(discountType)) {
        return res.status(400).json({ error: "Loại giảm giá không hợp lệ" });
      }
      coupon.discountType = discountType;
    }
    if (discountValue !== undefined) {
      const val = Number(discountValue);
      if (Number.isNaN(val) || val <= 0) {
        return res.status(400).json({ error: "Giá trị giảm phải lớn hơn 0" });
      }
      if (coupon.discountType === "percent" && val > 100) {
        return res.status(400).json({ error: "Phần trăm giảm không được vượt quá 100%" });
      }
      coupon.discountValue = val;
    }
    if (minOrderAmount !== undefined) {
      coupon.minOrderAmount = Math.max(0, Number(minOrderAmount) || 0);
    }
    if (maxDiscount !== undefined) {
      coupon.maxDiscount = Math.max(0, Number(maxDiscount) || 0);
    }
    if (usageLimit !== undefined) {
      coupon.usageLimit = Math.max(0, Math.floor(Number(usageLimit) || 0));
    }
    if (expiresAt !== undefined) {
      coupon.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }
    if (typeof isActive === "boolean") {
      coupon.isActive = isActive;
    }

    await coupon.save();
    return res.status(200).json({
      message: "Cập nhật mã giảm giá thành công",
      coupon,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/coupons/:id (Admin)
const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID mã giảm giá không hợp lệ" });
    }

    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Không tìm thấy mã giảm giá" });
    }

    return res.status(200).json({ message: "Đã xóa mã giảm giá" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  evaluateCoupon,
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};


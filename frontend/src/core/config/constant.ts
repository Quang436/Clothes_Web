import type { InvoiceStatus, PaymentMethod } from "../../types";

export const TOKEN_STORAGE_KEY = "token";
export const CART_STORAGE_KEY = "clothes_web_cart";

export const API_ENDPOINTS = {
  USERS: "/users",
  CATEGORIES: "/categories",
  PRODUCTS: "/products",
  OPTIONS: "/options",
  INVOICES: "/invoices",
  REVIEWS: "/reviews",
  WISHLIST: "/wishlist",
  ADMIN_STATS: "/admin/stats",
} as const;

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  pending: "Chờ xác nhận",
  paid: "Đã thanh toán",
  shipped: "Đang giao hàng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  stripe: "Thanh toán trực tuyến (Stripe)",
};

export const CLOTHING_SIZES = ["S", "M", "L", "XL", "XXL"] as const;


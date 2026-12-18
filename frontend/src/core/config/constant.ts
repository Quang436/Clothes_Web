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
  COUPONS: "/coupons",
} as const;

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  confirmed: "Đã xác nhận",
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

export const PRODUCT_COLOR_SWATCHES: Record<string, string> = {
  "Trắng": "#ffffff",
  "Đen": "#171717",
  "Xám": "#8c8c8c",
  "Be": "#dfd3c3",
  "Nâu": "#7c5840",
  "Đỏ": "#b83232",
  "Xanh dương": "#4a7ab5",
  "Xanh navy": "#1e3a5f",
  "Xanh rêu": "#4d6b53",
};

export const PRODUCT_COLORS = Object.keys(PRODUCT_COLOR_SWATCHES);

export const AGE_GROUPS = ["Dưới 18", "18 - 25", "26 - 35", "Trên 35"] as const;

export const PRICE_RANGE_PRESETS = [
  { id: "under-300", label: "Dưới 300k", minPrice: undefined, maxPrice: 300000 },
  { id: "300-600", label: "300k – 600k", minPrice: 300000, maxPrice: 600000 },
  { id: "over-600", label: "Trên 600k", minPrice: 600000, maxPrice: undefined },
] as const;


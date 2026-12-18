// File interface dùng chung cho cả nhóm (Quang, Trường, Dương)
// Ai thay đổi cấu trúc dữ liệu cần cập nhật file này và báo nhóm.

export type UserRole = "user" | "admin";

export type InvoiceStatus =
  | "confirmed"
  | "pending"
  | "paid"
  | "shipped"
  | "completed"
  | "cancelled";

export type PaymentMethod = "cod" | "stripe";

export interface Address {label:string;address:string;phone:string;recipient:string}
export interface User {
  addresses?:Address[];
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  wishlist?: string[] | Product[];
  isBlocked: boolean;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  description: string;
  image: string;
  category: Category | string;
  sizes: string[];
  sizeStock?: Record<string,number>;
  color?: string;
  ageGroup?: string;
  quantity: number;
  averageRating: number;
  numReviews: number;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceProductSnapshot {
  id: string;
  name: string;
  price: number;
  image?: string;
}

export interface InvoiceItem {
  product: InvoiceProductSnapshot;
  size: string;
  quantity: number;
}

export interface Invoice {
  history?: {status:InvoiceStatus;at?:string}[];
  paidAt?:string;
  returnRequest?: {kind:string;status:"requested"|"approved"|"rejected"|"resolved";reason:string;note?:string};
  _id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  items: InvoiceItem[];
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  totalAmount: number;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
  recipientName?: string;
  address: string;
  phoneNumber: string;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  image?:string;
  _id: string;
  user: Pick<User, "_id" | "name" | "email"> | string;
  product: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

export type ProductSortOption = "newest" | "price_asc" | "price_desc" | "rating";

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterOptions {
  categories: Pick<Category, "_id" | "name" | "slug">[];
  sizes: string[];
  colors: string[];
  ageGroups: string[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
  priceRange?: {
    min: number;
    max: number;
  };
}

export type CouponDiscountType = "percent" | "fixed";

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CouponValidationResponse {
  message: string;
  coupon: Pick<
    Coupon,
    "_id" | "code" | "description" | "discountType" | "discountValue" | "minOrderAmount" | "maxDiscount"
  >;
  discountAmount: number;
  finalTotal: number;
}

export interface AdminStats {
  totalRevenue: number;
  totalOrders?: number;
  totalProducts?: number;
  totalUsers?: number;
  ordersByStatus: Record<InvoiceStatus, number>;
  topProducts: Array<{
    productId: string;
    name: string;
    totalSold: number;
    revenue: number;
  }>;
  revenueByDate?: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}


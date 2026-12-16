import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type {
  Coupon,
  CouponDiscountType,
  CouponValidationResponse,
} from "../../types";

export interface CouponPayload {
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  expiresAt?: string | null;
  isActive?: boolean;
}

export const couponService = {
  validate: (payload: { code: string; subtotal: number }) =>
    api.post<CouponValidationResponse>(`${API_ENDPOINTS.COUPONS}/validate`, payload),

  getAll: () => api.get<{ coupons: Coupon[] }>(API_ENDPOINTS.COUPONS),

  create: (payload: CouponPayload) =>
    api.post<{ message: string; coupon: Coupon }>(API_ENDPOINTS.COUPONS, payload),

  update: (id: string, payload: Partial<CouponPayload>) =>
    api.put<{ message: string; coupon: Coupon }>(
      `${API_ENDPOINTS.COUPONS}/${id}`,
      payload
    ),

  remove: (id: string) =>
    api.delete<{ message: string }>(`${API_ENDPOINTS.COUPONS}/${id}`),
};


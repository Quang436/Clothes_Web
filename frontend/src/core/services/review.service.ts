import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export const reviewService = {
  getByProduct: (productId: string) =>
    api.get(`${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`),

  create: (productId: string, payload: { rating: number; comment: string }) =>
    api.post(`${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`, payload),

  remove: (reviewId: string) =>
    api.delete(`${API_ENDPOINTS.REVIEWS}/${reviewId}`),
};


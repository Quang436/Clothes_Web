import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export const wishlistService = {
  getAll: () => api.get(API_ENDPOINTS.WISHLIST),

  add: (productId: string) => api.post(`${API_ENDPOINTS.WISHLIST}/${productId}`),

  remove: (productId: string) =>
    api.delete(`${API_ENDPOINTS.WISHLIST}/${productId}`),
};


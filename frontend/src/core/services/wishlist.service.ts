import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Product } from "../../types";

export interface WishlistResponse {
  message?: string;
  wishlist: Product[];
}

export const wishlistService = {
  getAll: (signal?: AbortSignal) => api.get<WishlistResponse>(API_ENDPOINTS.WISHLIST, { signal }),

  add: (productId: string) =>
    api.post<WishlistResponse>(`${API_ENDPOINTS.WISHLIST}/${productId}`),

  remove: (productId: string) =>
    api.delete<WishlistResponse>(`${API_ENDPOINTS.WISHLIST}/${productId}`),
};

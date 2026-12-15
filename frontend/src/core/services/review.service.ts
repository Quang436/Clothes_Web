import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Review } from "../../types";

export interface ReviewMutationResponse {
  message: string;
  review?: Review;
  averageRating: number;
  numReviews: number;
}

export const reviewService = {
  getByProduct: (productId: string, signal?: AbortSignal) =>
    api.get<{ reviews: Review[] }>(
      `${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`,
      { signal }
    ),

  create: (productId: string, payload: { rating: number; comment: string }) =>
    api.post<ReviewMutationResponse>(
      `${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`,
      payload
    ),

  remove: (reviewId: string) =>
    api.delete<ReviewMutationResponse>(`${API_ENDPOINTS.REVIEWS}/${reviewId}`),
};

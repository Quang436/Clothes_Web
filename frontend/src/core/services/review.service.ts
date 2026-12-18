import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Review } from "../../types";

export interface ReviewMutationResponse {
  message: string;
  review?: Review;
  averageRating: number;
  numReviews: number;
}

export type RecentReview = Pick<Review, "_id" | "comment" | "rating"> & { author: string };

export const reviewService = {
  getRecent: (signal: AbortSignal) =>
    api.get<{ reviews: RecentReview[] }>(API_ENDPOINTS.REVIEWS + "/recent", { signal }),

  getByProduct: (productId: string, signal?: AbortSignal) =>
    api.get<{ reviews: Review[] }>(
      `${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`,
      { signal }
    ),

  create: (productId: string, payload: { rating: number; comment: string }, image?:File) =>
    api.post<ReviewMutationResponse>(
      `${API_ENDPOINTS.PRODUCTS}/${productId}/reviews`,
      image ? {...payload,image} : payload, image ? {headers:{"Content-Type":"multipart/form-data"}} : undefined
    ),

  remove: (reviewId: string) =>
    api.delete<ReviewMutationResponse>(`${API_ENDPOINTS.REVIEWS}/${reviewId}`),
};

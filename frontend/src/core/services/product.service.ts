import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export interface ProductQueryParams {
  name?: string;
  category?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export const productService = {
  getAll: (params?: ProductQueryParams) =>
    api.get(API_ENDPOINTS.PRODUCTS, { params }),

  getById: (id: string) => api.get(`${API_ENDPOINTS.PRODUCTS}/${id}`),

  getOptions: () => api.get(API_ENDPOINTS.OPTIONS),

  create: (formData: FormData) =>
    api.post(API_ENDPOINTS.PRODUCTS, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  update: (id: string, formData: FormData) =>
    api.put(`${API_ENDPOINTS.PRODUCTS}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  softDelete: (id: string) => api.patch(`${API_ENDPOINTS.PRODUCTS}/${id}`),

  hardDelete: (id: string) => api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`),
};


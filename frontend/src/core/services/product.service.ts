import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type {
  FilterOptions,
  Product,
  ProductListResponse,
  ProductSortOption,
} from "../../types";

export interface ProductQueryParams {
  name?: string;
  category?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: ProductSortOption;
}

export const productService = {
  getAll: (params?: ProductQueryParams) =>
    api.get<ProductListResponse>(API_ENDPOINTS.PRODUCTS, { params }),

  getById: (id: string) => api.get<Product>(`${API_ENDPOINTS.PRODUCTS}/${id}`),

  getOptions: () => api.get<FilterOptions>(API_ENDPOINTS.OPTIONS),

  create: (formData: FormData) =>
    api.post<Product>(API_ENDPOINTS.PRODUCTS, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  update: (id: string, formData: FormData) =>
    api.put<Product>(`${API_ENDPOINTS.PRODUCTS}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  softDelete: (id: string) => api.patch(`${API_ENDPOINTS.PRODUCTS}/${id}`),

  hardDelete: (id: string) => api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`),
};

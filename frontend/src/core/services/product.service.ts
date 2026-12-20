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
  color?: string;
  ageGroup?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: ProductSortOption;
}

// Keep catalog reads responsive even when the database is reconnecting.
const catalogTimeout = 5000;

export const productService = {
  getAll: (params?: ProductQueryParams, signal?: AbortSignal) =>
    api.get<ProductListResponse>(API_ENDPOINTS.PRODUCTS, { params, signal, timeout: catalogTimeout }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<Product>(`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`, { signal }),

  getOptions: (signal?: AbortSignal) =>
    api.get<FilterOptions>(API_ENDPOINTS.OPTIONS, { signal, timeout: catalogTimeout }),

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

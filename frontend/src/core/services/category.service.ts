import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Category } from "../../types";

export const categoryService = {
  getAll: (signal?: AbortSignal) => api.get<Category[]>(API_ENDPOINTS.CATEGORIES, { signal }),

  create: (payload: { name: string; slug?: string }) =>
    api.post<Category>(API_ENDPOINTS.CATEGORIES, payload),

  update: (id: string, payload: { name?: string; slug?: string }) =>
    api.put<Category>(`${API_ENDPOINTS.CATEGORIES}/${id}`, payload),

  remove: (id: string) => api.delete(`${API_ENDPOINTS.CATEGORIES}/${id}`),
};

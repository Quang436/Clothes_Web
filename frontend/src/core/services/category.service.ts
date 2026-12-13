import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export const categoryService = {
  getAll: () => api.get(API_ENDPOINTS.CATEGORIES),

  create: (payload: { name: string; slug?: string }) =>
    api.post(API_ENDPOINTS.CATEGORIES, payload),

  update: (id: string, payload: { name?: string; slug?: string }) =>
    api.put(`${API_ENDPOINTS.CATEGORIES}/${id}`, payload),

  remove: (id: string) => api.delete(`${API_ENDPOINTS.CATEGORIES}/${id}`),
};


import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export const userService = {
  signup: (payload: { name: string; email: string; password: string }) =>
    api.post(`${API_ENDPOINTS.USERS}/signup`, payload),

  login: (payload: { email: string; password: string }) =>
    api.post(`${API_ENDPOINTS.USERS}/login`, payload),

  getUserInfo: () => api.get(`${API_ENDPOINTS.USERS}/user-info`),

  updateProfile: (payload: { name?: string; phone?: string; address?: string }) =>
    api.put(`${API_ENDPOINTS.USERS}/profile`, payload),

  changePassword: (payload: { oldPassword: string; newPassword: string }) =>
    api.put(`${API_ENDPOINTS.USERS}/password`, payload),

  getAllUsers: () => api.get(API_ENDPOINTS.USERS),

  toggleBlockUser: (id: string, isBlocked: boolean) =>
    api.put(`${API_ENDPOINTS.USERS}/${id}`, { isBlocked }),

  softDeleteUser: (id: string) => api.patch(`${API_ENDPOINTS.USERS}/${id}`),
};


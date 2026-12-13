import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { User, UserRole } from "../../types";

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface UserQueryParams {
  search?: string;
  role?: UserRole;
}

export const userService = {
  signup: (payload: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>(`${API_ENDPOINTS.USERS}/signup`, payload),

  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>(`${API_ENDPOINTS.USERS}/login`, payload),

  getUserInfo: () => api.get<{ user: User }>(`${API_ENDPOINTS.USERS}/user-info`),

  updateProfile: (payload: { name?: string; phone?: string; address?: string }) =>
    api.put<{ message: string; user: User }>(`${API_ENDPOINTS.USERS}/profile`, payload),

  changePassword: (payload: { oldPassword: string; newPassword: string }) =>
    api.put<{ message: string }>(`${API_ENDPOINTS.USERS}/password`, payload),

  getAllUsers: (params?: UserQueryParams) =>
    api.get<{ users: User[] }>(API_ENDPOINTS.USERS, { params }),

  toggleBlockUser: (id: string, isBlocked: boolean) =>
    api.put<{ message: string; user: User }>(`${API_ENDPOINTS.USERS}/${id}`, {
      isBlocked,
    }),

  softDeleteUser: (id: string) =>
    api.patch<{ message: string; user: User }>(`${API_ENDPOINTS.USERS}/${id}`),
};

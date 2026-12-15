import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { AdminStats } from "../../types";

export const statsService = {
  getAdminStats: () => api.get<AdminStats>(API_ENDPOINTS.ADMIN_STATS),
};

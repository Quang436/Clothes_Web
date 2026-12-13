import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";

export const statsService = {
  getAdminStats: () => api.get(API_ENDPOINTS.ADMIN_STATS),
};


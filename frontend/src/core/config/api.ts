import axios from "axios";
import { TOKEN_STORAGE_KEY } from "./constant";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const apiOrigin = baseURL.replace(/\/api\/?$/, "");

export function resolveImageUrl(image?: string) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return apiOrigin + (image.startsWith("/") ? image : "/" + image);
}

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;


import { isAxiosError } from "axios";

export function getAuthError(error: unknown) {
  if (isAxiosError(error)) {
    if (!error.response) return "Không thể kết nối đến máy chủ. Vui lòng thử lại.";
    const { status, data } = error.response;
    if (status < 500 && typeof data?.error === "string") return data.error;
  }
  return "Đã xảy ra lỗi. Vui lòng thử lại sau.";
}

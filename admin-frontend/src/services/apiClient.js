import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1",
  withCredentials: true,
  timeout: 20000,
  headers: { "X-Client-App": "admin" },
});

apiClient.interceptors.request.use((config) => {
  if (["post", "patch", "put", "delete"].includes(config.method?.toLowerCase())) {
    const token = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("AdminCsrfToken="))?.slice("AdminCsrfToken=".length);
    if (token) config.headers.set("X-CSRF-Token", decodeURIComponent(token));
  }
  return config;
});

let refreshRequest;
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && original && !original._retry && !original.url?.includes("/users/login-user") && !original.url?.includes("/users/refresh-accesstoken")) {
      original._retry = true;
      try {
        refreshRequest ||= apiClient.post("/users/refresh-accesstoken");
        await refreshRequest;
        return apiClient(original);
      } catch {
        window.dispatchEvent(new CustomEvent("admin:session-expired"));
      } finally {
        refreshRequest = undefined;
      }
    }
    return Promise.reject(error);
  },
);

export const getErrorMessage = (error) => error.response?.data?.message || (error.code === "ERR_CANCELED" ? "Request cancelled" : error.response?.status === 401 ? "Your session expired. Sign in again." : "Could not reach the server. Check that the API is running and retry.");
export const unwrap = (response) => response.data?.data;
export const api = apiClient;
export default apiClient;

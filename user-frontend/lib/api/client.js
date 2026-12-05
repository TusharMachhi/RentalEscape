import axios from "axios";

const clientApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: { "X-Client-App": "user" },
});

clientApi.interceptors.request.use((config) => {
  if (
    typeof document !== "undefined" &&
    ["post", "patch", "put", "delete"].includes(config.method?.toLowerCase())
  ) {
    const token = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("UserCsrfToken="))
      ?.slice("UserCsrfToken=".length);
    if (token) config.headers.set("X-CSRF-Token", decodeURIComponent(token));
  }
  return config;
});

let refreshing;
clientApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthRequest =
      /\/auth\/(forgot-password|reset-password)|\/users\/(login-user|refresh-accesstoken)/.test(
        original?.url || "",
      );
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthRequest
    ) {
      original._retry = true;
      try {
        refreshing ||= clientApi.post("/users/refresh-accesstoken");
        await refreshing;
        return clientApi(original);
      } catch {
        const hasSessionMarker =
          typeof document !== "undefined" &&
          document.cookie
            .split(";")
            .some((part) => part.trim().startsWith("UserCsrfToken="));
        if (typeof window !== "undefined" && hasSessionMarker)
          window.dispatchEvent(new Event("user:session-expired"));
      } finally {
        refreshing = undefined;
      }
    }
    return Promise.reject(error);
  },
);

export default clientApi;

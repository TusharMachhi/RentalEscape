import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  withCredentials: true,
  timeout: 20_000,
  headers: { Accept: "application/json" },
});
apiClient.defaults.headers.common["X-Client-App"] = "host";

apiClient.interceptors.request.use((config) => {
  if (typeof document !== "undefined" && ["post", "patch", "put", "delete"].includes(config.method?.toLowerCase())) {
    const token = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("HostCsrfToken="))?.slice("HostCsrfToken=".length);
    if (token) config.headers.set("X-CSRF-Token", decodeURIComponent(token));
  }
  return config;
});

let refreshInFlight;
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isAuthRequest = /\/users\/(login-user|refresh-accesstoken)/.test(request?.url || "");
    if (error.response?.status === 401 && request && !request._retried && !isAuthRequest) {
      request._retried = true;
      try {
        refreshInFlight ||= apiClient.post("/users/refresh-accesstoken");
        await refreshInFlight;
        return apiClient(request);
      } catch {
        if (typeof window !== "undefined") window.dispatchEvent(new Event("host:session-expired"));
      } finally {
        refreshInFlight = undefined;
      }
    }
    return Promise.reject(error);
  },
);

export function unwrap(response) { return response.data?.data; }
export function normalizeApiError(error) {
  const status = error?.response?.status;
  if (status === 401) return { status, message: "Your session has expired. Sign in again." };
  if (status === 403) return { status, message: "You do not have permission to view this resource." };
  return { status, message: error?.response?.data?.message || (error?.code === "ERR_CANCELED" ? "Request cancelled." : "The service is unavailable. Check the connection and retry.") };
}

export default apiClient;

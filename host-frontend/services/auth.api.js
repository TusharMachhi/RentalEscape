import apiClient, { unwrap } from "@/lib/api-client.js";
export const authApi = {
  login: async (payload) => unwrap(await apiClient.post("/users/login-user", payload)),
  logout: async () => apiClient.post("/users/logout-user"),
  me: async (signal) => unwrap(await apiClient.get("/profile/me", { signal })),
};

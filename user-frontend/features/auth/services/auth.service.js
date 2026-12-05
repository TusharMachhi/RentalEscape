import clientApi from "@/lib/api/client";

const authService = {
  async login(credentials) {
    const response = await clientApi.post("/users/login-user", credentials);
    return response.data?.data ?? null;
  },
  async currentUser() {
    const response = await clientApi.get("/profile/me");
    return response.data?.data ?? null;
  },
  logout() {
    return clientApi.post("/users/logout-user");
  },
  async register(formData) {
    const response = await clientApi.post("/users/create-user", formData);
    return response.data?.data ?? null;
  },
  async requestPasswordReset(email) {
    return clientApi.post("/auth/forgot-password", { email });
  },
  async resetPassword(payload) {
    return clientApi.post("/auth/reset-password", payload);
  },
  async changePassword(payload) {
    return clientApi.patch("/auth/change-password", payload);
  },
  async verifyEmail(payload) {
    return clientApi.post("/profile/verify-email", payload);
  },
};

export default authService;

import clientApi from "@/lib/axiosCLietApi";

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
};

export default authService;

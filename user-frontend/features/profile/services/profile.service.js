import clientApi from "@/lib/api/client";

const profileService = {
  async update(payload) {
    const response = await clientApi.patch("/profile/me", payload);
    return response.data?.data ?? null;
  },
  async uploadAvatar(file) {
    const payload = new FormData();
    payload.append("avatar", file);
    const response = await clientApi.patch("/profile/me/avatar", payload, {
      timeout: 120_000,
    });
    return response.data?.data ?? null;
  },
  async removeAvatar() {
    const response = await clientApi.delete("/profile/me/avatar");
    return response.data?.data ?? null;
  },
  async requestEmailChange(email, password) {
    return clientApi.patch("/profile/me/email", { email, password });
  },
};

export default profileService;

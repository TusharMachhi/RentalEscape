import apiClient from "@/lib/api-client.js";
export const profileApi = {
  update: async (payload) => { const response = await apiClient.patch("/profile/me", payload); return response.data?.data; },
  uploadImage: async (file) => { const data = new FormData(); data.append("avatar", file); return apiClient.patch("/profile/me/avatar", data, { timeout: 120_000 }); },
  removeImage: async () => { const response = await apiClient.delete("/profile/me/avatar"); return response.data?.data; },
  changeEmail: async (payload) => apiClient.patch("/profile/me/email", payload),
};

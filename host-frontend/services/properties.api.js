import apiClient, { unwrap } from "@/lib/api-client.js";
export const propertyApi = {
  listMine: async (signal, params) => unwrap(await apiClient.get("/property/host/mine", { signal, params })),
  categories: async (signal) => unwrap(await apiClient.get("/category/getall-catergories", { signal })),
  create: async (formData) => unwrap(await apiClient.post("/property/create-property", formData, { timeout: 300_000 })),
  get: async (id, signal) => unwrap(await apiClient.get(`/property/host/${id}`, { signal })),
  getAvailability: async (id, from, to, signal) => unwrap(await apiClient.get(`/property/host/${id}/availability`, { signal, params: { from, to } })),
  update: async ({ id, formData, onUploadProgress }) => unwrap(await apiClient.patch(`/property/host/${id}`, formData, { timeout: 300_000, onUploadProgress })),
  remove: async (id) => unwrap(await apiClient.delete(`/property/host/${id}`)),
  submit: async (id) => unwrap(await apiClient.patch(`/property/host/${id}/submit`)),
  setStatus: async ({ id, status }) => unwrap(await apiClient.patch(`/property/host/${id}/status`, { status })),
  availability: async ({ id, blockDates, unblockDates }) => unwrap(await apiClient.patch(`/property/host/${id}/availability`, { blockDates, unblockDates })),
};

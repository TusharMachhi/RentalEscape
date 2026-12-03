import apiClient, { unwrap } from "@/lib/api-client.js";
export const bookingApi = {
  listMine: async (signal, params) => unwrap(await apiClient.get("/bookings/host", { signal, params })),
  detail: async (signal, id) => unwrap(await apiClient.get(`/bookings/${encodeURIComponent(id)}`, { signal })),
  updateStatus: async (id, status) => unwrap(await apiClient.patch(`/bookings/${encodeURIComponent(id)}/host-status`, { status })),
};

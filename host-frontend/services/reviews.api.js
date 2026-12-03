import apiClient, { unwrap } from "@/lib/api-client.js";
export const reviewApi = {
  listMine: async (signal, params) => unwrap(await apiClient.get("/reviews/host", { signal, params })),
  respond: async (id, message) => unwrap(await apiClient.patch(`/reviews/${encodeURIComponent(id)}/response`, { message })),
};

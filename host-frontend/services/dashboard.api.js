import apiClient, { unwrap } from "@/lib/api-client.js";
export const dashboardApi = {
  overview: async (signal, params = {}) => unwrap(await apiClient.get("/host/dashboard/overview", { signal, params })),
  revenue: async (signal, params = {}) => unwrap(await apiClient.get("/host/dashboard/revenue", { signal, params })),
  bookings: async (signal, params = {}) => unwrap(await apiClient.get("/host/dashboard/bookings", { signal, params })),
  propertyPerformance: async (signal, params = {}) => unwrap(await apiClient.get("/host/dashboard/properties", { signal, params })),
};

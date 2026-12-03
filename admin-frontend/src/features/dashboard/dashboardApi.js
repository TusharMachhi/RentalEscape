import api from "../../services/apiClient.js";

export const dashboardApi = {
  overview: (signal, range = {}) => api.get("/admin/dashboard/overview", { signal, params: range }),
  revenue: (signal, range = {}, groupBy = "day") => api.get("/admin/dashboard/revenue", { signal, params: { ...range, groupBy } }),
  bookings: (signal, params = {}) => api.get("/admin/dashboard/bookings", { signal, params }),
  users: (signal, params = {}) => api.get("/admin/dashboard/users", { signal, params }),
  properties: (signal) => api.get("/admin/dashboard/properties", { signal }),
  operations: (signal, params = {}) => api.get("/admin/dashboard/operations", { signal, params }),
};

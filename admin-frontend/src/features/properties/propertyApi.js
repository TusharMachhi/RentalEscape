import api from "../../services/apiClient.js";
export const propertyApi = {
  list: (signal, params) => api.get("/property/admin/properties", { signal, params }),
  moderate: (id, payload) => api.patch(`/property/${id}/moderation`, payload),
};

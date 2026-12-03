import api from "../../services/apiClient.js";
export const reviewApi = { list: (signal, params) => api.get("/reviews/admin", { signal, params }), moderate: (id, visibility) => api.patch(`/reviews/${id}/moderation`, { visibility }) };

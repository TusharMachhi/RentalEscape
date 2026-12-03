import api from "../../services/apiClient.js";
export const transactionApi = { list: (signal, params) => api.get("/payments/admin", { signal, params }) };

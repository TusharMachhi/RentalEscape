import { dashboardApi } from "@/services/dashboard.api.js";
export const earningsApi = { revenue: (signal, params) => dashboardApi.revenue(signal, params) };

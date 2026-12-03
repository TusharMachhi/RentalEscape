import { useQueries, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./dashboardApi.js";
import { unwrap } from "../../services/apiClient.js";

export const dashboardKeys = { all: ["admin-dashboard"], overview: (range) => ["admin-dashboard", "overview", range], revenue: (range, groupBy) => ["admin-dashboard", "revenue", range, groupBy], bookings: (params) => ["admin-dashboard", "bookings", params], users: (range) => ["admin-dashboard", "users", range], properties: ["admin-dashboard", "properties"], operations: (range) => ["admin-dashboard", "operations", range] };
export const useAdminOverview = (range = {}) => useQuery({ queryKey: dashboardKeys.overview(range), queryFn: ({ signal }) => dashboardApi.overview(signal, range).then(unwrap), placeholderData: (previous) => previous });
export const useAdminRevenue = (range = {}, groupBy = "day") => useQuery({ queryKey: dashboardKeys.revenue(range, groupBy), queryFn: ({ signal }) => dashboardApi.revenue(signal, range, groupBy).then(unwrap), placeholderData: (previous) => previous });
export const useAdminBookings = (params = {}) => useQuery({ queryKey: dashboardKeys.bookings(params), queryFn: ({ signal }) => dashboardApi.bookings(signal, params).then(unwrap), placeholderData: (previous) => previous });
export const useDashboardSections = (range = {}) => useQueries({ queries: [
  { queryKey: dashboardKeys.overview(range), queryFn: ({ signal }) => dashboardApi.overview(signal, range).then(unwrap), staleTime: 30_000 },
  { queryKey: dashboardKeys.revenue(range, "day"), queryFn: ({ signal }) => dashboardApi.revenue(signal, range, "day").then(unwrap) },
  { queryKey: dashboardKeys.bookings({ ...range, page: 1, limit: 8 }), queryFn: ({ signal }) => dashboardApi.bookings(signal, { ...range, page: 1, limit: 8 }).then(unwrap) },
  { queryKey: dashboardKeys.users(range), queryFn: ({ signal }) => dashboardApi.users(signal, range).then(unwrap) },
  { queryKey: dashboardKeys.properties, queryFn: ({ signal }) => dashboardApi.properties(signal).then(unwrap) },
  { queryKey: dashboardKeys.operations(range), queryFn: ({ signal }) => dashboardApi.operations(signal, range).then(unwrap) },
] });

"use client";
import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/services/dashboard.api.js";
import { queryKeys } from "@/lib/query-keys.js";
export const useHostOverview = (params = {}) => useQuery({ queryKey: queryKeys.dashboard.overview(params), queryFn: ({ signal }) => dashboardApi.overview(signal, params), placeholderData: (previous) => previous });
export const useHostRevenue = (params = {}) => useQuery({ queryKey: queryKeys.dashboard.revenue(params, params.groupBy || "day"), queryFn: ({ signal }) => dashboardApi.revenue(signal, params), placeholderData: (previous) => previous });
export const useHostBookingAnalytics = (params = {}) => useQuery({ queryKey: queryKeys.dashboard.bookings(params), queryFn: ({ signal }) => dashboardApi.bookings(signal, params), placeholderData: (previous) => previous });
export const useHostPropertyAnalytics = (params = {}) => useQuery({ queryKey: queryKeys.dashboard.properties, queryFn: ({ signal }) => dashboardApi.propertyPerformance(signal, params), placeholderData: (previous) => previous });

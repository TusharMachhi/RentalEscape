"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingApi } from "@/services/bookings.api.js";
import { queryKeys } from "@/lib/query-keys.js";
export const useHostBookings = (params = {}) => useQuery({ queryKey: queryKeys.bookings.list(params), queryFn: ({ signal }) => bookingApi.listMine(signal, params), placeholderData: (previous) => previous });
export const useHostBooking = (id) => useQuery({ queryKey: queryKeys.bookings.detail(id), queryFn: ({ signal }) => bookingApi.detail(signal, id), enabled: Boolean(id) });
export function useHostBookingStatus() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, status }) => bookingApi.updateStatus(id, status), onSettled: (_data, _error, variables) => { client.invalidateQueries({ queryKey: queryKeys.bookings.all }); client.invalidateQueries({ queryKey: queryKeys.bookings.detail(variables.id) }); client.invalidateQueries({ queryKey: ["host-dashboard"] }); } });
}

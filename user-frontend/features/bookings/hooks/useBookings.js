"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelBooking,
  createBooking,
  getBooking,
  getMyBookings,
} from "@/features/bookings/services/booking.service";

export const useMyBookings = (filters = {}) =>
  useQuery({
    queryKey: ["bookings", "mine", filters],
    queryFn: () => getMyBookings(filters),
  });
export const useBooking = (id) =>
  useQuery({
    queryKey: ["bookings", id],
    queryFn: () => getBooking(id),
    enabled: Boolean(id),
  });
export const useCreateBooking = () =>
  useMutation({ mutationFn: createBooking });
export const useCancelBooking = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => client.invalidateQueries({ queryKey: ["bookings"] }),
  });
};

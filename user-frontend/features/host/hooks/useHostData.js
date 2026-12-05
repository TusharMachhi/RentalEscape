"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import hostService from "@/features/host/services/host.service";

export const hostApplicationQueryKey = ["host-application", "me"];
export const hostDashboardQueryKey = ["host", "dashboard"];

export function useHostApplication() {
  return useQuery({
    queryKey: hostApplicationQueryKey,
    queryFn: ({ signal }) => hostService.getApplication(signal),
    retry: false,
  });
}

export function useHostDashboard(params = {}) {
  return useQuery({
    queryKey: [...hostDashboardQueryKey, params],
    queryFn: ({ signal }) => hostService.getDashboard(signal, params),
    retry: false,
  });
}

export function useHostDashboardActions() {
  const queryClient = useQueryClient();
  const refreshDashboard = () =>
    queryClient.invalidateQueries({ queryKey: hostDashboardQueryKey });

  const updateBooking = useMutation({
    mutationFn: ({ bookingId, status }) =>
      hostService.updateBookingStatus(bookingId, status),
    onSuccess: refreshDashboard,
  });
  const respondToReview = useMutation({
    mutationFn: ({ reviewId, message }) =>
      hostService.respondToReview(reviewId, message),
    onSuccess: refreshDashboard,
  });

  return { updateBooking, respondToReview };
}

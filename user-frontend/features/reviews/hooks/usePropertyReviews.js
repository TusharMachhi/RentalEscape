"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewService } from "@/features/reviews/services/review.service";

export const reviewKeys = {
  root: ["reviews"],
  property: (id) => ["reviews", "property", id],
  list: (id, page) => ["reviews", "property", id, "list", page],
  stats: (id) => ["reviews", "property", id, "stats"],
  eligible: (id) => ["reviews", "property", id, "eligible"],
  booking: (id) => ["reviews", "booking", id],
};

export function usePropertyReviews(propertyId, page = 1) {
  return useQuery({
    queryKey: reviewKeys.list(propertyId, page),
    queryFn: ({ signal }) => reviewService.list(propertyId, { page, signal }),
    enabled: Boolean(propertyId),
  });
}

export function usePropertyReviewStats(propertyId) {
  return useQuery({
    queryKey: reviewKeys.stats(propertyId),
    queryFn: ({ signal }) => reviewService.stats(propertyId, signal),
    enabled: Boolean(propertyId),
  });
}

export function useEligibleReviewBookings(propertyId, enabled) {
  return useQuery({
    queryKey: reviewKeys.eligible(propertyId),
    queryFn: ({ signal }) => reviewService.eligibleBookings(propertyId, signal),
    enabled: Boolean(propertyId && enabled),
    retry: false,
  });
}

export function useBookingReview(bookingId, enabled = true) {
  return useQuery({
    queryKey: reviewKeys.booking(bookingId),
    queryFn: ({ signal }) => reviewService.bookingReview(bookingId, signal),
    enabled: Boolean(bookingId && enabled),
    retry: false,
  });
}

function useReviewMutation(mutationFn) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_result, variables) => {
      const propertyId = variables.propertyId;
      client.invalidateQueries({ queryKey: reviewKeys.property(propertyId) });
      client.invalidateQueries({ queryKey: reviewKeys.root });
      client.invalidateQueries({ queryKey: ["properties"] });
    },
  });
}

export function useCreateReview() {
  return useReviewMutation(({ propertyId, ...payload }) => reviewService.create(payload));
}

export function useUpdateReview() {
  return useReviewMutation(({ reviewId, propertyId, ...payload }) => reviewService.update(reviewId, payload));
}

export function useDeleteReview() {
  return useReviewMutation(({ reviewId }) => reviewService.remove(reviewId));
}

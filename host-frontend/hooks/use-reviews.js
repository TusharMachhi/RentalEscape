"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewApi } from "@/services/reviews.api.js";
import { queryKeys } from "@/lib/query-keys.js";
export const useHostReviews = (params = {}) => useQuery({ queryKey: queryKeys.reviews.list(params), queryFn: ({ signal }) => reviewApi.listMine(signal, params), placeholderData: (previous) => previous });
export function useRespondToReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, message }) => reviewApi.respond(id, message),
    onMutate: async ({ id, message }) => { await client.cancelQueries({ queryKey: queryKeys.reviews.all }); const old = client.getQueriesData({ queryKey: queryKeys.reviews.all }); client.setQueriesData({ queryKey: queryKeys.reviews.all }, (data) => data && ({ ...data, reviews: data.reviews?.map((review) => review._id === id ? { ...review, hostResponse: { message, respondedAt: new Date().toISOString() } } : review) })); return { old }; },
    onError: (_error, _variables, context) => context?.old?.forEach(([key, data]) => client.setQueryData(key, data)),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.reviews.all }),
  });
}

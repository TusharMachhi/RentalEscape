import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "../../services/apiClient.js";
import { reviewApi } from "./reviewApi.js";
export const reviewKeys = { all: ["admin-reviews"], list: (params) => ["admin-reviews", params] };
export const useAdminReviews = (params) => useQuery({ queryKey: reviewKeys.list(params), queryFn: ({ signal }) => reviewApi.list(signal, params).then(unwrap), placeholderData: (previous) => previous });
export const useModerateReview = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, visibility }) => reviewApi.moderate(id, visibility),
    onMutate: async ({ id, visibility }) => { await client.cancelQueries({ queryKey: reviewKeys.all }); const snapshots = client.getQueriesData({ queryKey: reviewKeys.all }); client.setQueriesData({ queryKey: reviewKeys.all }, (old) => old && ({ ...old, reviews: old.reviews?.map((row) => row._id === id ? { ...row, visibility } : row) })); return { snapshots }; },
    onError: (_error, _variables, context) => context?.snapshots?.forEach(([key, value]) => client.setQueryData(key, value)),
    onSettled: () => { client.invalidateQueries({ queryKey: reviewKeys.all }); client.invalidateQueries({ queryKey: ["admin-dashboard"] }); },
  });
};

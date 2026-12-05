"use client";

import { useMutation, useQuery, useQueryClient, useIsMutating } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";
import { useToast } from "@/features/favorites/components/ToastProvider.jsx";
import favoriteService from "@/features/favorites/services/favorite.service.js";

export const favoriteKeys = {
  root: ["favorites"],
  ids: (userId) => ["favorites", String(userId), "ids"],
  lists: (userId) => ["favorites", String(userId), "list"],
  list: (userId, page, limit) => ["favorites", String(userId), "list", page, limit],
  toggle: (userId, propertyId) => ["favorites", String(userId), "toggle", String(propertyId)],
};

const favoriteId = (value) => String(value?._id || value);

export function useFavoriteIds() {
  const userQuery = useCurrentUser();
  const userId = userQuery.data?._id;
  const query = useQuery({
    queryKey: favoriteKeys.ids(userId || "guest"),
    queryFn: ({ signal }) => favoriteService.getIds(signal),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
  return { userQuery, userId, query };
}

export function useFavoriteList(page = 1, limit = 12) {
  const { userId } = useFavoriteIds();
  return useQuery({
    queryKey: favoriteKeys.list(userId || "guest", page, limit),
    queryFn: ({ signal }) => favoriteService.getList({ page, limit, signal }),
    enabled: Boolean(userId),
    staleTime: 15_000,
  });
}

export function useFavorite(propertyId) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { userQuery, userId, query: idsQuery } = useFavoriteIds();
  const id = String(propertyId || "");
  const key = favoriteKeys.ids(userId || "guest");
  const isFavorite = Boolean(userId && (idsQuery.data || []).includes(id));
  const mutationKey = favoriteKeys.toggle(userId || "guest", id);
  const pendingCount = useIsMutating({ mutationKey, exact: true });
  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ next }) => next ? favoriteService.add(id) : favoriteService.remove(id),
    onMutate: async ({ next }) => {
      await queryClient.cancelQueries({ queryKey: key });
      await queryClient.cancelQueries({ queryKey: favoriteKeys.lists(userId) });
      const previousIds = queryClient.getQueryData(key);
      const previousLists = queryClient.getQueriesData({ queryKey: favoriteKeys.lists(userId) });
      queryClient.setQueryData(key, (current = []) => next
        ? [...new Set([...current.map(favoriteId), id])]
        : current.filter((currentId) => favoriteId(currentId) !== id));
      if (!next) {
        queryClient.setQueriesData({ queryKey: favoriteKeys.lists(userId) }, (current) => {
          if (!current?.items) return current;
          const items = current.items.filter((item) => favoriteId(item) !== id);
          const total = Math.max(0, (current.pagination?.total || 0) - (items.length === current.items.length ? 0 : 1));
          const limit = current.pagination?.limit || 12;
          return {
            ...current,
            items,
            pagination: {
              ...current.pagination,
              total,
              totalPages: Math.ceil(total / limit),
              hasNextPage: current.pagination?.page * limit < total,
              hasPrevPage: current.pagination?.page > 1,
            },
          };
        });
      }
      return { previousIds, previousLists };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousIds !== undefined) queryClient.setQueryData(key, context.previousIds);
      else queryClient.removeQueries({ queryKey: key, exact: true });
      context?.previousLists?.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast({ message: "Could not update favorites. Please try again.", variant: "error" });
    },
    onSuccess: (_data, { next }) => {
      toast({ message: next ? "Added to your favorites." : "Removed from your favorites." });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: favoriteKeys.lists(userId) });
    },
  });

  return {
    isFavorite,
    isPending: pendingCount > 0 || mutation.isPending,
    isLoading: userQuery.isPending || (Boolean(userId) && idsQuery.isPending),
    toggle: (next = !isFavorite) => mutation.mutate({ next }),
    userQuery,
    userId,
  };
}

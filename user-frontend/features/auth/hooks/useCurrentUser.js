"use client";

import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import authService from "@/features/auth/services/auth.service.js";
import { authKeys } from "@/features/auth/utils/authKeys";

export const currentUserQueryKey = authKeys.currentUser;

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserQueryKey,
    queryFn: () => authService.currentUser(),
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => (query.state.data ? 30_000 : false),
  });
}

const subscribeHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function useHydratedCurrentUser() {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    getHydratedSnapshot,
    getServerHydrationSnapshot,
  );
  const query = useCurrentUser();
  return { ...query, data: hydrated ? query.data : undefined };
}

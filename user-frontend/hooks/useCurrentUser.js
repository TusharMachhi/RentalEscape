"use client";

import { useQuery } from "@tanstack/react-query";
import authService from "@/services/auth.service.js";

export const currentUserQueryKey = ["profile", "me"];

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserQueryKey,
    queryFn: () => authService.currentUser(),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => query.state.data ? 30_000 : false,
  });
}

"use client";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.api.js";
import { queryKeys } from "@/lib/query-keys.js";

export function useCurrentUser() {
  return useQuery({ queryKey: queryKeys.me, queryFn: ({ signal }) => authApi.me(signal), retry: false, staleTime: 0 });
}
export function useHostLogin() {
  const client = useQueryClient();
  return useMutation({ mutationFn: async (payload) => {
    const user = await authApi.login(payload);
    if (!(user?.roles || [user?.role]).includes("host")) {
      await authApi.logout().catch(() => {});
      throw new Error("Host access is available after an administrator approves your application.");
    }
    return user;
  }, onSuccess: (user) => client.setQueryData(queryKeys.me, user) });
}
export function useHostLogout() {
  const client = useQueryClient();
  return useMutation({ mutationFn: () => authApi.logout(), onSettled: () => client.removeQueries({ queryKey: queryKeys.me }) });
}

export function useSessionExpiry() {
  const client = useQueryClient();
  useEffect(() => {
    const expire = () => client.removeQueries({ queryKey: queryKeys.me });
    window.addEventListener("host:session-expired", expire);
    return () => window.removeEventListener("host:session-expired", expire);
  }, [client]);
}

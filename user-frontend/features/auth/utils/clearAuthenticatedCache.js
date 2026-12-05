import { currentUserQueryKey } from "@/features/auth/hooks/useCurrentUser";

export function clearAuthenticatedCache(queryClient) {
  queryClient.setQueryData(currentUserQueryKey, null);
  queryClient.removeQueries({ queryKey: ["bookings"] });
  queryClient.removeQueries({ queryKey: ["favorites"] });
  queryClient.removeQueries({ queryKey: ["host"] });
  queryClient.removeQueries({ queryKey: ["host-application"] });
}

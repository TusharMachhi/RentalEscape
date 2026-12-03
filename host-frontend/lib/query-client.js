import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: true,
      retry: (attempt, error) => error?.response?.status >= 500 && attempt < 2,
    },
    mutations: { retry: 0 },
  },
});

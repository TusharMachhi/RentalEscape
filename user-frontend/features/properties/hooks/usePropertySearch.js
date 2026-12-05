"use client";

import { useQuery } from "@tanstack/react-query";
import { searchProperties } from "@/features/properties/services/propertySearch.service";

export function usePropertySearch(filters) {
  return useQuery({
    queryKey: ["properties", "search", filters],
    queryFn: ({ signal }) => searchProperties(filters, signal),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

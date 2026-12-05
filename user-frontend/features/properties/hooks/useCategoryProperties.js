"use client";

import { useQuery } from "@tanstack/react-query";
import { searchProperties } from "@/features/properties/services/propertySearch.service";

export function useCategoryProperties(category) {
  return useQuery({
    queryKey: ["properties", "homepage", "category", category],
    queryFn: ({ signal }) =>
      searchProperties({ category, limit: 10, sort: "recommended" }, signal),
    enabled: Boolean(category),
    staleTime: 60_000,
  });
}

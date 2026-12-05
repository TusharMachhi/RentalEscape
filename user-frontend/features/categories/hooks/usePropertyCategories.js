"use client";

import { useQuery } from "@tanstack/react-query";
import { getPropertyCategories } from "@/features/categories/services/category.service";

export const propertyCategoryQueryKey = ["property", "categories"];

export function usePropertyCategories() {
  return useQuery({
    queryKey: propertyCategoryQueryKey,
    queryFn: ({ signal }) => getPropertyCategories(signal),
    staleTime: 5 * 60 * 1000,
  });
}

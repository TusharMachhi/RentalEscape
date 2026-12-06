"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { searchProperties } from "@/features/properties/services/propertySearch.service";
import { PROPERTY_PAGE_SIZE } from "@/features/search/utils/propertySearchParams.mjs";

export function usePropertySearch(filters) {
  const { page, limit, ...queryFilters } = filters;
  return useInfiniteQuery({
    queryKey: ["properties", "browse", queryFilters, page],
    initialPageParam: page,
    queryFn: ({ pageParam, signal }) =>
      searchProperties(
        { ...queryFilters, page: pageParam, limit: PROPERTY_PAGE_SIZE },
        signal,
      ),
    getNextPageParam: (lastPage) =>
      lastPage.pagination?.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
    staleTime: 30_000,
  });
}

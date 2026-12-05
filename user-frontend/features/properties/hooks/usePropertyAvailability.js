"use client";

import { useQuery } from "@tanstack/react-query";
import { getPropertyAvailability } from "@/features/properties/services/propertyAvailability.service";

export function usePropertyAvailability(propertyId, from, to) {
  return useQuery({
    queryKey: ["properties", propertyId, "availability", from, to],
    queryFn: ({ signal }) =>
      getPropertyAvailability(propertyId, { from, to, signal }),
    enabled: Boolean(propertyId && from && to),
    staleTime: 60_000,
    retry: false,
  });
}

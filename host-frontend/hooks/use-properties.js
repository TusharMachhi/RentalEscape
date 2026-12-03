"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { propertyApi } from "@/services/properties.api.js";
import { queryKeys } from "@/lib/query-keys.js";
export const useHostProperties = (params = {}) => useQuery({ queryKey: queryKeys.properties.list(params), queryFn: ({ signal }) => propertyApi.listMine(signal, params), placeholderData: (previous) => previous });
export const usePropertyCategories = () => useQuery({ queryKey: queryKeys.properties.categories, queryFn: ({ signal }) => propertyApi.categories(signal), staleTime: 10 * 60_000 });
export function useCreateProperty() {
  const client = useQueryClient();
  return useMutation({ mutationFn: propertyApi.create, onSuccess: () => { client.invalidateQueries({ queryKey: queryKeys.properties.all }); client.invalidateQueries({ queryKey: ["host-dashboard"] }); } });
}
export function usePropertyAction(action) {
  const client = useQueryClient();
  return useMutation({ mutationFn: action, onSuccess: () => { client.invalidateQueries({ queryKey: queryKeys.properties.all }); client.invalidateQueries({ queryKey: ["host-dashboard"] }); client.invalidateQueries({ queryKey: ["host-bookings"] }); } });
}

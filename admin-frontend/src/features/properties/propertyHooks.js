import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { propertyApi } from "./propertyApi.js";
import { unwrap } from "../../services/apiClient.js";
export const propertyKeys = { all: ["admin-properties"], list: (params) => ["admin-properties", params] };
export const useAdminProperties = (params) => useQuery({ queryKey: propertyKeys.list(params), queryFn: ({ signal }) => propertyApi.list(signal, params).then(unwrap), placeholderData: (previous) => previous });
export const useModerateProperty = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, rejectionReason }) => propertyApi.moderate(id, { status, ...(rejectionReason ? { rejectionReason } : {}) }),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey: propertyKeys.all });
      const snapshots = client.getQueriesData({ queryKey: propertyKeys.all });
      client.setQueriesData({ queryKey: propertyKeys.all }, (old) => old && ({ ...old, properties: old.properties?.filter((item) => item._id !== id) }));
      return { snapshots, id, status };
    },
    onError: (_error, _variables, context) => context?.snapshots?.forEach(([key, value]) => client.setQueryData(key, value)),
    onSettled: () => { client.invalidateQueries({ queryKey: propertyKeys.all }); client.invalidateQueries({ queryKey: ["admin-dashboard"] }); },
  });
};
export const useSetAdminListingStatus = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, status }) => propertyApi.setListingStatus(id, status), onSettled: () => { client.invalidateQueries({ queryKey: propertyKeys.all }); client.invalidateQueries({ queryKey: ["admin-dashboard"] }); } });
};

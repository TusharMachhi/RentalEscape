"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "@/services/profile.api.js";
import { queryKeys } from "@/lib/query-keys.js";
export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({ mutationFn: profileApi.update, onSuccess: (user) => client.setQueryData(queryKeys.me, user) });
}
export function useUploadProfileImage() {
  const client = useQueryClient();
  return useMutation({ mutationFn: profileApi.uploadImage, onSettled: () => client.invalidateQueries({ queryKey: queryKeys.me }) });
}
export function useRemoveProfileImage() {
  const client = useQueryClient();
  return useMutation({ mutationFn: profileApi.removeImage, onSuccess: (user) => client.setQueryData(queryKeys.me, user) });
}
export function useChangeProfileEmail() {
  return useMutation({ mutationFn: profileApi.changeEmail });
}

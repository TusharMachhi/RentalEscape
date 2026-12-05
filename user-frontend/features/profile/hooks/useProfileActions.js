"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import profileService from "@/features/profile/services/profile.service";
import { currentUserQueryKey } from "@/features/auth/hooks/useCurrentUser";

export function useProfileActions() {
  const queryClient = useQueryClient();
  const updateProfile = useMutation({
    mutationFn: profileService.update,
    onSuccess: (user) => queryClient.setQueryData(currentUserQueryKey, user),
  });
  const uploadAvatar = useMutation({
    mutationFn: profileService.uploadAvatar,
    onSuccess: (user) => queryClient.setQueryData(currentUserQueryKey, user),
  });
  const removeAvatar = useMutation({
    mutationFn: profileService.removeAvatar,
    onSuccess: (user) => queryClient.setQueryData(currentUserQueryKey, user),
  });
  const requestEmailChange = useMutation({
    mutationFn: ({ email, password }) =>
      profileService.requestEmailChange(email, password),
  });

  return { updateProfile, uploadAvatar, removeAvatar, requestEmailChange };
}

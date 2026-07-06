'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { contactInviteRepository } from '@/lib/repositories/contact-invite.repository'
import { useAuthStore } from '@/lib/stores/auth.store'

export function useContactInvite(
  workspaceId: string | undefined,
  evangelistId: string | undefined,
  enabled: boolean,
) {
  const accessToken = useAuthStore((state) => state.accessToken)

  return useQuery({
    queryKey: ['contact-invite', workspaceId, evangelistId],
    queryFn: () =>
      contactInviteRepository.create(
        workspaceId!,
        { evangelistId: evangelistId! },
        useAuthStore.getState().accessToken!,
      ),
    enabled: enabled && !!workspaceId && !!evangelistId && !!accessToken,
    staleTime: 0,
    retry: false,
  })
}

export function useRegenerateContactInvite(
  workspaceId: string | undefined,
  evangelistId: string | undefined,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      contactInviteRepository.create(
        workspaceId!,
        { evangelistId: evangelistId!, forceRegenerate: true },
        useAuthStore.getState().accessToken!,
      ),
    onSuccess: (response) => {
      queryClient.setQueryData(['contact-invite', workspaceId, evangelistId], response)
    },
  })
}

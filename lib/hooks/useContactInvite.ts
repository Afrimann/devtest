'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { contactInviteRepository } from '@/lib/repositories/contact-invite.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'

/**
 * Every QR invite in the workspace, with its `usedCount`. This is the only
 * real QR-usage signal the API exposes — there is no scan-tracking endpoint.
 */
export function useContactInvites() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['contact-invites', workspace?.id],
    queryFn: () => contactInviteRepository.list(workspace!.id),
    enabled: !!workspace?.id,
    staleTime: 60 * 1000,
  })
}

export function useContactInvite(
  workspaceId: string | undefined,
  evangelistId: string | undefined,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['contact-invite', workspaceId, evangelistId],
    queryFn: () => contactInviteRepository.create(workspaceId!, { evangelistId: evangelistId! }),
    enabled: enabled && !!workspaceId && !!evangelistId,
    // The invite is stable per missionary — reuse it across remounts (e.g.
    // navigating away and back to the QR tab) instead of re-issuing a
    // create call every time, which only needs to run once every few
    // minutes and shouldn't fail just because the screen was revisited.
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}

// The invite's own qrCodeUrl is a short-lived signed S3 URL, so it can't just
// be cached alongside the (long-lived) invite record — it needs to be
// (re)fetched from this dedicated endpoint each time it's actually displayed.
export function useInviteQrImage(
  workspaceId: string | undefined,
  inviteId: string | undefined,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['contact-invite-qr', workspaceId, inviteId],
    queryFn: () => contactInviteRepository.getQr(workspaceId!, inviteId!),
    enabled: enabled && !!workspaceId && !!inviteId,
    staleTime: 0,
    retry: 1,
  })
}

export function useRegenerateContactInvite(
  workspaceId: string | undefined,
  evangelistId: string | undefined,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      contactInviteRepository.create(workspaceId!, { evangelistId: evangelistId!, forceRegenerate: true }),
    onSuccess: (response) => {
      queryClient.setQueryData(['contact-invite', workspaceId, evangelistId], response)
    },
  })
}

'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { contactInviteRepository } from '@/lib/repositories/contact-invite.repository'
import type { SubmitPublicContactInviteRequest } from '@/lib/types/contact-invite.types'

export function useValidatePublicContactInvite(token: string | null) {
  return useQuery({
    queryKey: ['public-contact-invite', token],
    queryFn: () => contactInviteRepository.validatePublic(token!),
    enabled: !!token,
    retry: false,
    staleTime: 0,
  })
}

export function useSubmitPublicContactInvite() {
  return useMutation({
    mutationFn: (body: SubmitPublicContactInviteRequest) =>
      contactInviteRepository.submitPublic(body),
  })
}

'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { helpRepository } from '@/lib/repositories/help.repository'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { HttpError } from '@/lib/types/api.types'
import type { SupportRequestPayload, FeedbackPayload } from '@/lib/types/help.types'

function errorMsg(error: unknown, fallback: string) {
  return error instanceof HttpError ? error.message : fallback
}

export function useSubmitSupportRequest() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useMutation({
    mutationFn: (payload: SupportRequestPayload) => {
      const { accessToken } = useAuthStore.getState()
      return helpRepository.submitSupportRequest(workspace!.id, payload, accessToken!)
    },
    onSuccess: () => {
      toast.success("Support request sent. We'll get back to you soon.")
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not send your request. Please try again.'))
    },
  })
}

export function useSubmitFeedback() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useMutation({
    mutationFn: (payload: FeedbackPayload) => {
      const { accessToken } = useAuthStore.getState()
      return helpRepository.submitFeedback(workspace!.id, payload, accessToken!)
    },
    onSuccess: () => {
      toast.success('Thanks for the feedback!')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not send your feedback. Please try again.'))
    },
  })
}

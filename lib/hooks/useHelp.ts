'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { helpRepository } from '@/lib/repositories/help.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import type { SupportRequestPayload, FeedbackPayload } from '@/lib/types/help.types'

export function useSubmitSupportRequest() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useMutation({
    mutationFn: (payload: SupportRequestPayload) => helpRepository.submitSupportRequest(workspace!.id, payload),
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
    mutationFn: (payload: FeedbackPayload) => helpRepository.submitFeedback(workspace!.id, payload),
    onSuccess: () => {
      toast.success('Thanks for the feedback!')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not send your feedback. Please try again.'))
    },
  })
}

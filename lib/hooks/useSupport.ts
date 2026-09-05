'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supportRepository } from '@/lib/repositories/support.repository'
import { getErrorMessage } from '@/lib/utils/errors'
import type { CreateSupportTicketRequest, SupportTicketsQueryParams } from '@/lib/types/support.types'

export function useSupportTickets(params: SupportTicketsQueryParams = {}) {
  return useQuery({
    queryKey: ['support-tickets', params],
    queryFn: () => supportRepository.getTickets(params),
    staleTime: 60 * 1000,
  })
}

export function useCreateSupportTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateSupportTicketRequest) => supportRepository.createTicket(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] })
      toast.success("Ticket submitted. We'll get back to you soon.")
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Could not submit your ticket. Please try again.'))
    },
  })
}

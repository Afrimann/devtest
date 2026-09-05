import { apiRequest } from '@/lib/api/api-client'
import type {
  CreateSupportTicketRequest,
  SupportTicketListResponse,
  SupportTicketResponse,
  SupportTicketsQueryParams,
} from '@/lib/types/support.types'

function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export const supportRepository = {
  getTickets: (params: SupportTicketsQueryParams = {}) =>
    apiRequest<SupportTicketListResponse>(`/api/support/tickets${toQueryString(params)}`, {
      authenticated: true,
    }),

  createTicket: (payload: CreateSupportTicketRequest) => {
    const body = new FormData()
    body.append('subject', payload.subject)
    body.append('message', payload.message)
    if (payload.attachment) body.append('attachment', payload.attachment)

    return apiRequest<SupportTicketResponse>('/api/support/tickets', {
      method: 'POST',
      body,
      authenticated: true,
    })
  },
}

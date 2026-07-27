import { apiRequest } from '../api/api-client'
import type {
  SupportRequestPayload,
  SupportRequestResponse,
  FeedbackPayload,
  FeedbackResponse,
} from '../types/help.types'

export const helpRepository = {
  submitSupportRequest: (workspaceId: string, payload: SupportRequestPayload) => {
    const body = new FormData()
    body.append('subject', payload.subject)
    body.append('message', payload.message)
    if (payload.screenshot) body.append('screenshot', payload.screenshot)

    return apiRequest<SupportRequestResponse>(`/api/workspaces/${workspaceId}/support-requests`, {
      method: 'POST',
      body,
      authenticated: true,
    })
  },

  submitFeedback: (workspaceId: string, payload: FeedbackPayload) =>
    apiRequest<FeedbackResponse>(`/api/workspaces/${workspaceId}/feedback`, {
      method: 'POST',
      body: payload,
      authenticated: true,
    }),
}

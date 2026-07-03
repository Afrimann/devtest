import { apiRequest } from '../api/api-client'
import type {
  SupportRequestPayload,
  SupportRequestResponse,
  FeedbackPayload,
  FeedbackResponse,
} from '../types/help.types'

export const helpRepository = {
  submitSupportRequest: (workspaceId: string, payload: SupportRequestPayload, token: string) => {
    const body = new FormData()
    body.append('subject', payload.subject)
    body.append('message', payload.message)
    if (payload.screenshot) body.append('screenshot', payload.screenshot)

    return apiRequest<SupportRequestResponse>(`/api/workspaces/${workspaceId}/support-requests`, {
      method: 'POST',
      body,
      token,
    })
  },

  submitFeedback: (workspaceId: string, payload: FeedbackPayload, token: string) =>
    apiRequest<FeedbackResponse>(`/api/workspaces/${workspaceId}/feedback`, {
      method: 'POST',
      body: payload,
      token,
    }),
}

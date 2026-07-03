export interface SupportRequestPayload {
  subject: string
  message: string
  screenshot?: File
}

export interface SupportRequestResponse {
  data: {
    id: string
    createdAt: string
  }
}

export interface FeedbackPayload {
  category: 'feature-request' | 'bug' | 'general'
  message: string
}

export interface FeedbackResponse {
  data: {
    id: string
    createdAt: string
  }
}

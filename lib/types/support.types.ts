export interface SupportTicket {
  id: string
  userId: string
  email: string
  subject: string
  message: string
  attachmentKey?: string | null
  attachmentUrl?: string | null
  attachmentFileName?: string | null
  createdAt: string
  updatedAt: string
}

export interface SupportTicketsQueryParams {
  limit?: number
  offset?: number
}

export interface SupportTicketListResponse {
  data: SupportTicket[]
  totalRecords: number
}

export interface SupportTicketResponse {
  data: SupportTicket
  message: string
}

export interface CreateSupportTicketRequest {
  subject: string
  message: string
  attachment?: File
}

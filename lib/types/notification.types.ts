export interface AppNotification {
  id: string
  workspaceId: string
  recipientUserId: string
  actorUserId: string
  type: string
  importance: string
  title: string
  body: string
  entityType: string
  entityId: string
  metadata: Record<string, unknown>
  readAt: string | null
  emailSentAt: string | null
  createdAt: string
  updatedAt: string
}

export interface NotificationsResponse {
  data: AppNotification[]
  totalRecords: number
  unreadCount: number
}

export interface UnreadCountResponse {
  unreadCount: number
}

export interface MarkReadResponse {
  data: AppNotification
}

export interface MarkAllReadResponse {
  updatedCount: number
}

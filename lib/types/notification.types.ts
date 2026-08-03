export type NotificationImportance = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL'

export type NotificationType =
  | 'CONTACT_CREATED'
  | 'CONTACT_UPDATED'
  | 'CONTACT_DELETED'
  | 'CONTACT_STATUS_CHANGED'
  | 'CONTACT_INVITE_SUBMITTED'
  | 'EVENT_CREATED'
  | 'EVENT_UPDATED'
  | 'EVENT_DELETED'
  | 'WORKSPACE_MEMBER_INVITED'
  | 'WORKSPACE_INVITE_ACCEPTED'
  | 'WORKSPACE_INVITE_DECLINED'
  | 'WORKSPACE_MEMBER_PERMISSIONS_UPDATED'
  | 'WORKSPACE_MEMBER_REMOVED'
  | 'PASSWORD_CHANGED'
  | 'SIGNED_IN'
  | 'GENERIC'

/** Shown in Recent Activity; everything below this is bell-only. */
export const IMPORTANT_NOTIFICATION_LEVELS: readonly NotificationImportance[] = ['CRITICAL', 'HIGH']

export interface AppNotification {
  id: string
  // Nullable on the API — account-level notifications (e.g. PASSWORD_CHANGED)
  // aren't scoped to a workspace.
  workspaceId: string | null
  recipientUserId: string
  actorUserId: string | null
  type: NotificationType
  importance: NotificationImportance
  title: string
  body: string
  entityType: string | null
  entityId: string | null
  metadata: Record<string, unknown> | null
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

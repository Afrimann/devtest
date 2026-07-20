export interface AppNotification {
  id: string
  title: string
  message: string
  type?: string
  read: boolean
  createdAt: string
}

/** Normalize whatever shape the backend sends for notification:list into AppNotification[]. */
export function normalizeNotificationList(payload: unknown): AppNotification[] {
  const raw = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === 'object' &&
        Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : payload &&
          typeof payload === 'object' &&
          Array.isArray((payload as { notifications?: unknown }).notifications)
        ? (payload as { notifications: unknown[] }).notifications
        : []

  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item, index) => {
      const id = String(item.id ?? item._id ?? `notification-${index}`)
      const title = String(item.title ?? item.subject ?? item.type ?? 'Notification')
      const message = String(
        item.message ?? item.body ?? item.content ?? item.description ?? '',
      )
      const read = Boolean(item.read ?? item.isRead ?? false)
      const createdAt = String(
        item.createdAt ?? item.created_at ?? item.timestamp ?? new Date().toISOString(),
      )
      const type = item.type != null ? String(item.type) : undefined

      return { id, title, message, type, read, createdAt }
    })
}

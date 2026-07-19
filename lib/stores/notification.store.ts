import { create } from 'zustand'
import type { AppNotification } from '@/lib/types/notification.types'
import { normalizeNotificationList } from '@/lib/types/notification.types'

interface NotificationState {
  notifications: AppNotification[]
  setNotifications: (payload: unknown) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  clearNotifications: () => void
  unreadCount: () => number
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],

  setNotifications: (payload) => {
    set({ notifications: normalizeNotificationList(payload) })
  },

  markAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }))
  },

  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }))
  },

  clearNotifications: () => set({ notifications: [] }),

  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}))

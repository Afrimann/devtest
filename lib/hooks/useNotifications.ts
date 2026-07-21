'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { notificationRepository } from '@/lib/repositories/notification.repository'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage } from '@/lib/utils/errors'
import type { NotificationsResponse } from '@/lib/types/notification.types'

export function useNotifications() {
  const { accessToken } = useAuthStore()
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['notifications', workspace?.id],
    queryFn: () =>
      notificationRepository.list(
        { limit: 20, offset: 0, workspaceId: workspace?.id },
        useAuthStore.getState().accessToken!,
      ),
    enabled: !!accessToken,
    staleTime: 60 * 1000,
  })
}

export function useUnreadNotificationCount() {
  const { accessToken } = useAuthStore()
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['notifications', 'unread-count', workspace?.id],
    queryFn: () =>
      notificationRepository.unreadCount(workspace?.id, useAuthStore.getState().accessToken!),
    enabled: !!accessToken,
    staleTime: 60 * 1000,
  })
}

export function useMarkNotificationRead() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => {
      const { accessToken } = useAuthStore.getState()
      return notificationRepository.markAsRead(id, accessToken!)
    },
    onSuccess: (response) => {
      queryClient.setQueryData<NotificationsResponse>(['notifications', workspace?.id], (old) => {
        if (!old) return old
        const wasUnread = old.data.find((n) => n.id === response.data.id)?.readAt == null
        return {
          ...old,
          data: old.data.map((n) => (n.id === response.data.id ? response.data : n)),
          unreadCount: wasUnread ? Math.max(0, old.unreadCount - 1) : old.unreadCount,
        }
      })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Could not mark notification as read.'))
    },
  })
}

export function useMarkAllNotificationsRead() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => {
      const { accessToken } = useAuthStore.getState()
      return notificationRepository.markAllAsRead(workspace?.id, accessToken!)
    },
    onSuccess: () => {
      queryClient.setQueryData<NotificationsResponse>(['notifications', workspace?.id], (old) => {
        if (!old) return old
        const now = new Date().toISOString()
        return {
          ...old,
          data: old.data.map((n) => (n.readAt ? n : { ...n, readAt: now })),
          unreadCount: 0,
        }
      })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Could not mark all notifications as read.'))
    },
  })
}

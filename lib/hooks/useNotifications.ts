'use client'

import { useMemo } from 'react'
import { useQuery, useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { toast } from 'sonner'
import { notificationRepository } from '@/lib/repositories/notification.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage } from '@/lib/utils/errors'
import type { NotificationsResponse } from '@/lib/types/notification.types'

type NotificationsPages = InfiniteData<NotificationsResponse, number>

export const NOTIFICATIONS_PAGE_SIZE = 20

// Loads a page at a time (limit/offset), with fetchNextPage()/hasNextPage
// for a "load more as you scroll" panel instead of one fixed batch of 20.
export function useNotifications() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  const query = useInfiniteQuery({
    queryKey: ['notifications', workspace?.id],
    queryFn: ({ pageParam }) =>
      notificationRepository.list({ limit: NOTIFICATIONS_PAGE_SIZE, offset: pageParam, workspaceId: workspace?.id }),
    initialPageParam: 0,
    // Paginate on page fullness rather than `totalRecords`: a short page means
    // we've reached the end. Deriving it from totalRecords instead breaks if
    // the API reports it per-page rather than as a grand total, which stops
    // pagination dead after the first page.
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < NOTIFICATIONS_PAGE_SIZE) return undefined
      return allPages.reduce((sum, page) => sum + page.data.length, 0)
    },
    staleTime: 60 * 1000,
  })

  const notifications = useMemo(() => query.data?.pages.flatMap((page) => page.data) ?? [], [query.data])
  const unreadCount = query.data?.pages[0]?.unreadCount ?? 0

  return { ...query, notifications, unreadCount }
}

export function useUnreadNotificationCount() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['notifications', 'unread-count', workspace?.id],
    queryFn: () => notificationRepository.unreadCount(workspace?.id),
    staleTime: 60 * 1000,
  })
}

export function useMarkNotificationRead() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => notificationRepository.markAsRead(id),
    onSuccess: (response) => {
      queryClient.setQueryData<NotificationsPages>(['notifications', workspace?.id], (old) => {
        if (!old) return old
        const wasUnread = old.pages
          .flatMap((page) => page.data)
          .find((n) => n.id === response.data.id)?.readAt == null
        return {
          ...old,
          pages: old.pages.map((page, i) => ({
            ...page,
            data: page.data.map((n) => (n.id === response.data.id ? response.data : n)),
            unreadCount: i === 0 && wasUnread ? Math.max(0, page.unreadCount - 1) : page.unreadCount,
          })),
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
    mutationFn: () => notificationRepository.markAllAsRead(workspace?.id),
    onSuccess: () => {
      queryClient.setQueryData<NotificationsPages>(['notifications', workspace?.id], (old) => {
        if (!old) return old
        const now = new Date().toISOString()
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((n) => (n.readAt ? n : { ...n, readAt: now })),
            unreadCount: 0,
          })),
        }
      })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Could not mark all notifications as read.'))
    },
  })
}

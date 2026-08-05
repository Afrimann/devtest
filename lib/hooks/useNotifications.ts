'use client'

import { useEffect, useMemo } from 'react'
import { useQuery, useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { toast } from 'sonner'
import { notificationRepository } from '@/lib/repositories/notification.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage } from '@/lib/utils/errors'
import { IMPORTANT_NOTIFICATION_LEVELS, type NotificationsResponse } from '@/lib/types/notification.types'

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

// Bound on how far back we'll page looking for important notifications. The
// list endpoint has no `importance` filter, so this is a client-side scan —
// without a cap, a workspace whose notifications are all LOW/NORMAL would
// page through its entire history to fill a five-row card.
const IMPORTANT_SCAN_PAGE_LIMIT = 5

/**
 * High-signal notifications for the dashboard's Recent Activity card.
 *
 * Deliberately shares the `['notifications', workspaceId]` infinite query with
 * useNotifications() rather than issuing its own request: NotificationBell is
 * already mounted alongside this on the dashboard, so a separate key would
 * double the network calls for the same rows. The side effect is that pages
 * fetched here are also visible to the bell, which it already handles.
 */
export function useImportantNotifications(limit = 5) {
  const { notifications, fetchNextPage, hasNextPage, isFetchingNextPage, ...query } = useNotifications()

  const important = useMemo(() => {
    const filtered = notifications.filter((n) => IMPORTANT_NOTIFICATION_LEVELS.includes(n.importance))
    // CRITICAL above HIGH, then newest first within each level.
    return filtered.sort((a, b) => {
      const byLevel =
        IMPORTANT_NOTIFICATION_LEVELS.indexOf(a.importance) - IMPORTANT_NOTIFICATION_LEVELS.indexOf(b.importance)
      if (byLevel !== 0) return byLevel
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [notifications])

  const pagesLoaded = query.data?.pages.length ?? 0
  const needsMore =
    important.length < limit && hasNextPage === true && pagesLoaded < IMPORTANT_SCAN_PAGE_LIMIT

  // `pagesLoaded` must be a dependency: when a page resolves faster than React
  // re-renders, there is no intermediate isFetchingNextPage=true render, so
  // `needsMore`/`isFetchingNextPage` look unchanged between consecutive pages
  // and the effect would be skipped — leaving the scan stalled after one extra
  // page with the card stuck on its skeleton.
  useEffect(() => {
    if (needsMore && !isFetchingNextPage) fetchNextPage()
  }, [needsMore, isFetchingNextPage, pagesLoaded, fetchNextPage])

  return {
    ...query,
    notifications: important.slice(0, limit),
    // Still "loading" while we're paging for more, so the card shows its
    // skeleton instead of flashing an empty state that's about to fill in.
    isLoading: query.isLoading || needsMore || (isFetchingNextPage && important.length < limit),
  }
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

"use client";

import { useEffect, useMemo } from "react";
import {
  useQuery,
  useQueries,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationRepository } from "@/lib/repositories/notification.repository";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useWorkspaces } from "@/lib/hooks/useWorkspace";
import { getErrorMessage } from "@/lib/utils/errors";
import {
  IMPORTANT_NOTIFICATION_LEVELS,
  type NotificationsResponse,
  type UnreadCountResponse,
} from "@/lib/types/notification.types";

type NotificationsPages = InfiniteData<NotificationsResponse, number>;

export const NOTIFICATIONS_PAGE_SIZE = 20;

// Loads a page at a time with fetchNextPage()/hasNextPage, for "load more as you scroll" instead of one fixed batch of 20.
export function useNotifications() {
  const workspace = useWorkspaceStore((state) => state.workspace);

  const query = useInfiniteQuery({
    queryKey: ["notifications", workspace?.id],
    queryFn: ({ pageParam }) =>
      notificationRepository.list({
        limit: NOTIFICATIONS_PAGE_SIZE,
        offset: pageParam,
        workspaceId: workspace?.id,
      }),
    initialPageParam: 0,
    // Paginate on page fullness, not `totalRecords` — that breaks pagination dead after page one if the API reports it per-page, not as a grand total.
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < NOTIFICATIONS_PAGE_SIZE) return undefined;
      return allPages.reduce((sum, page) => sum + page.data.length, 0);
    },
    staleTime: 60 * 1000,
  });

  const notifications = useMemo(
    () => query.data?.pages.flatMap((page) => page.data) ?? [],
    [query.data],
  );
  const unreadCount = query.data?.pages[0]?.unreadCount ?? 0;

  return { ...query, notifications, unreadCount };
}

// Cap on the client-side scan for important notifications (no `importance` filter exists) — otherwise an all-LOW workspace pages its whole history.
const IMPORTANT_SCAN_PAGE_LIMIT = 5;

// Shares useNotifications()'s query key rather than a separate request, since NotificationBell is already mounted alongside this on the dashboard.
export function useImportantNotifications(limit = 5) {
  const {
    notifications,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ...query
  } = useNotifications();

  const important = useMemo(() => {
    const filtered = notifications.filter((n) =>
      IMPORTANT_NOTIFICATION_LEVELS.includes(n.importance),
    );
    // CRITICAL above HIGH, then newest first within each level.
    return filtered.sort((a, b) => {
      const byLevel =
        IMPORTANT_NOTIFICATION_LEVELS.indexOf(a.importance) -
        IMPORTANT_NOTIFICATION_LEVELS.indexOf(b.importance);
      if (byLevel !== 0) return byLevel;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notifications]);

  const pagesLoaded = query.data?.pages.length ?? 0;
  const needsMore =
    important.length < limit &&
    hasNextPage === true &&
    pagesLoaded < IMPORTANT_SCAN_PAGE_LIMIT;

  // `pagesLoaded` must be a dependency — a page resolving faster than React re-renders can skip the isFetchingNextPage=true render and stall the scan.
  useEffect(() => {
    if (needsMore && !isFetchingNextPage) fetchNextPage();
  }, [needsMore, isFetchingNextPage, pagesLoaded, fetchNextPage]);

  return {
    ...query,
    notifications: important.slice(0, limit),
    // Still "loading" while paging for more, so the card shows its skeleton instead of flashing an empty state that's about to fill in.
    isLoading:
      query.isLoading ||
      needsMore ||
      (isFetchingNextPage && important.length < limit),
  };
}

export function useUnreadNotificationCount() {
  const workspace = useWorkspaceStore((state) => state.workspace);

  return useQuery({
    queryKey: ["notifications", "unread-count", workspace?.id],
    queryFn: () => notificationRepository.unreadCount(workspace?.id),
    staleTime: 60 * 1000,
  });
}

// One unread-count request per workspace, run in the background so the sidebar can badge every
// workspace, not just the active one. Keyed identically to useUnreadNotificationCount, so the
// active workspace's entry is shared rather than double-fetched.
export function useWorkspaceUnreadCounts() {
  const { data: workspaces } = useWorkspaces();

  const results = useQueries({
    queries: (workspaces ?? []).map((ws) => ({
      queryKey: ["notifications", "unread-count", ws.id],
      queryFn: () => notificationRepository.unreadCount(ws.id),
      staleTime: 60 * 1000,
    })),
  });

  return useMemo(() => {
    const counts: Record<string, number> = {};
    (workspaces ?? []).forEach((ws, i) => {
      counts[ws.id] = results[i]?.data?.unreadCount ?? 0;
    });
    return counts;
  }, [workspaces, results]);
}

export function useMarkNotificationRead() {
  const workspace = useWorkspaceStore((state) => state.workspace);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationRepository.markAsRead(id),
    onSuccess: (response) => {
      let wasUnread = false;
      queryClient.setQueryData<NotificationsPages>(
        ["notifications", workspace?.id],
        (old) => {
          if (!old) return old;
          wasUnread =
            old.pages
              .flatMap((page) => page.data)
              .find((n) => n.id === response.data.id)?.readAt == null;
          return {
            ...old,
            pages: old.pages.map((page, i) => ({
              ...page,
              data: page.data.map((n) =>
                n.id === response.data.id ? response.data : n,
              ),
              unreadCount:
                i === 0 && wasUnread
                  ? Math.max(0, page.unreadCount - 1)
                  : page.unreadCount,
            })),
          };
        },
      );
      if (wasUnread) {
        queryClient.setQueryData<UnreadCountResponse>(
          ["notifications", "unread-count", workspace?.id],
          (old) =>
            old ? { unreadCount: Math.max(0, old.unreadCount - 1) } : old,
        );
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not mark notification as read."),
      );
    },
  });
}

export function useMarkAllNotificationsRead() {
  const workspace = useWorkspaceStore((state) => state.workspace);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationRepository.markAllAsRead(workspace?.id),
    onSuccess: () => {
      queryClient.setQueryData<NotificationsPages>(
        ["notifications", workspace?.id],
        (old) => {
          if (!old) return old;
          const now = new Date().toISOString();
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((n) =>
                n.readAt ? n : { ...n, readAt: now },
              ),
              unreadCount: 0,
            })),
          };
        },
      );
      queryClient.setQueryData<UnreadCountResponse>(
        ["notifications", "unread-count", workspace?.id],
        { unreadCount: 0 },
      );
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not mark all notifications as read."),
      );
    },
  });
}

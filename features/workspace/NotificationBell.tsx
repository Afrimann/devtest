'use client'

import { useEffect, useMemo, useState } from 'react'
import { Bell } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '@/lib/hooks/useNotifications'
import { ErrorState } from '@/components/ui/error-state'
import { timeAgo, cn } from '@/lib/utils'

type NotificationTab = 'all' | 'unread'

interface NotificationBellProps {
  className?: string
  variant?: 'default' | 'mobile'
}

function NotificationSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-2.5">
          <Skeleton className="mt-1.5 h-2 w-2 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 flex flex-col gap-1.5">
            <Skeleton className="h-3 w-3/5 rounded" />
            <Skeleton className="h-2.5 w-4/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function NotificationBell({
  className,
  variant = 'default',
}: NotificationBellProps) {
  const {
    notifications,
    unreadCount,
    isLoading,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useNotifications()
  const markAsRead = useMarkNotificationRead()
  const markAllAsRead = useMarkAllNotificationsRead()

  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<NotificationTab>('all')
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null)

  // Filtered from the pages already loaded rather than refetching with a
  // server-side `unreadOnly`: this keeps the single shared query (and its
  // optimistic mark-as-read updates) intact, and rows disappear from Unread
  // the instant they're read.
  const visible = useMemo(
    () => (tab === 'unread' ? notifications.filter((n) => n.readAt == null) : notifications),
    [tab, notifications],
  )

  // On Unread, an early page can legitimately contain no unread rows while
  // more exist further back. Keep paging instead of claiming "all caught up".
  const mayHaveMoreUnread =
    tab === 'unread' && hasNextPage === true && unreadCount > visible.length

  useEffect(() => {
    if (!sentinel || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage()
      },
      { rootMargin: '120px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinel, hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'relative flex items-center justify-center rounded-lg p-1.5 text-body hover:bg-surface-hover transition-colors duration-150',
            className,
          )}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : 'Notifications'
          }
        >
          <Bell
            className={
              variant === 'mobile'
                ? 'h-6 w-6 fill-black text-black'
                : 'h-5 w-5'
            }
            strokeWidth={variant === 'mobile' ? undefined : 1.75}
          />
          {unreadCount > 0 && (
            <span
              className={cn(
                'absolute rounded-full bg-destructive text-white font-semibold flex items-center justify-center',
                variant === 'mobile'
                  ? 'top-0.5 right-0.5 min-w-2.5 h-2.5 border-2 border-white'
                  : 'top-0.5 right-0.5 min-w-4 h-4 px-1 text-[10px] leading-none',
              )}
            >
              {variant === 'mobile'
                ? null
                : unreadCount > 9
                  ? '9+'
                  : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[min(100vw-2rem,22rem)] p-0 overflow-hidden"
      >
        <div className="flex flex-col gap-2.5 px-4 py-3 border-b border-border-subtle">
          <p className="text-sm font-semibold text-heading">Notifications</p>

          <div className="flex items-center justify-between gap-3">
            <Tabs value={tab} onValueChange={(v) => setTab(v as NotificationTab)}>
              {/* The default TabsList fill (#f9fafb) is near-invisible on the
                  popover's white surface, so this instance needs a border and
                  a deeper track for the white active pill to read against. */}
              <TabsList className="border border-border bg-surface-hover p-0.5">
                <TabsTrigger value="all" className="px-2.5 py-1">
                  All
                </TabsTrigger>
                <TabsTrigger value="unread" className="gap-1.5 px-2.5 py-1">
                  Unread
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-primary px-1.5 text-sm font-semibold leading-tight text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllAsRead.mutate()}
                disabled={markAllAsRead.isPending}
                className="shrink-0 text-sm font-semibold text-primary hover:text-primary-dark transition-colors disabled:opacity-50"
              >
                Mark all read
              </button>
            )}
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <NotificationSkeleton />
          ) : isError ? (
            <ErrorState
              error={error}
              fallbackMessage="Could not load notifications."
              className="border-0 rounded-none py-10"
            />
          ) : visible.length === 0 && !mayHaveMoreUnread ? (
            <div className="px-4 py-10 text-center">
              <Bell className="mx-auto mb-2 h-8 w-8 text-subtle" strokeWidth={1.5} />
              <p className="text-sm font-medium text-heading">
                {tab === 'unread' ? 'Nothing unread' : 'No notifications yet'}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {tab === 'unread'
                  ? "You're all caught up."
                  : "You'll see updates here when something happens."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {visible.map((notification) => {
                const isUnread = notification.readAt == null
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => isUnread && markAsRead.mutate(notification.id)}
                      className={cn(
                        'w-full text-left px-4 py-3 transition-colors hover:bg-surface-hover',
                        isUnread && 'bg-surface-active/60',
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            isUnread ? 'bg-primary' : 'bg-transparent',
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-heading truncate">
                            {notification.title}
                          </p>
                          {notification.body && (
                            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                              {notification.body}
                            </p>
                          )}
                          <p className="text-sm text-subtle mt-1">
                            {timeAgo(notification.createdAt)}
                          </p>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
              {hasNextPage && (
                <li>
                  <div ref={setSentinel} className="flex flex-col justify-center py-1">
                    {isFetchingNextPage ? (
                      <NotificationSkeleton count={2} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => fetchNextPage()}
                        className="w-full py-1 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
                      >
                        Load more
                      </button>
                    )}
                  </div>
                </li>
              )}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

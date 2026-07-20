'use client'

import { Bell } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useNotificationStore } from '@/lib/stores/notification.store'
import { timeAgo, cn } from '@/lib/utils'

interface NotificationBellProps {
  className?: string
  /** Larger filled icon style used on the mobile workspace header */
  variant?: 'default' | 'mobile'
}

export default function NotificationBell({
  className,
  variant = 'default',
}: NotificationBellProps) {
  const notifications = useNotificationStore((s) => s.notifications)
  const markAsRead = useNotificationStore((s) => s.markAsRead)
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead)
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <Popover>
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
                  ? 'top-0.5 right-0.5 min-w-[10px] h-2.5 border-2 border-white'
                  : 'top-0.5 right-0.5 min-w-[16px] h-4 px-1 text-[10px] leading-none',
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
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border-subtle">
          <div>
            <p className="text-sm font-semibold text-heading">Notifications</p>
            {unreadCount > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {unreadCount} unread
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Bell className="mx-auto mb-2 h-8 w-8 text-subtle" strokeWidth={1.5} />
              <p className="text-sm font-medium text-heading">No notifications yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                You&apos;ll see updates here when something happens.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => markAsRead(notification.id)}
                    className={cn(
                      'w-full text-left px-4 py-3 transition-colors hover:bg-surface-hover',
                      !notification.read && 'bg-surface-active/60',
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          notification.read ? 'bg-transparent' : 'bg-primary',
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-heading truncate">
                          {notification.title}
                        </p>
                        {notification.message && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {notification.message}
                          </p>
                        )}
                        <p className="text-xs text-subtle mt-1">
                          {timeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

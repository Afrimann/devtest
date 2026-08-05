'use client'

import { Inbox } from 'lucide-react'
import { ErrorState } from '@/components/ui/error-state'
import { useImportantNotifications } from '@/lib/hooks/useNotifications'
import { timeAgo, cn } from '@/lib/utils'

const ACTIVITY_COUNT = 5

function RecentActivitySkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: ACTIVITY_COUNT }).map((_, i) => (
        <div
          key={i}
          className="flex gap-3 py-3 border-b border-border-subtle last:border-b-0"
        >
          <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-surface-hover animate-pulse" />
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="h-3.5 w-2/5 rounded bg-surface-hover animate-pulse" />
            <div className="h-3 w-4/5 rounded bg-surface-hover animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function RecentActivity() {
  const { notifications, isLoading, isError, error } = useImportantNotifications(ACTIVITY_COUNT)

  return (
    <div className="bg-surface rounded-2xl p-5 flex flex-col border border-border-card">
      <h3 className="font-bold text-lg text-heading mb-4">Recent activity</h3>

      {isLoading ? (
        <RecentActivitySkeleton />
      ) : isError ? (
        <ErrorState error={error} fallbackMessage="Could not load recent activity." className="border-none py-10" />
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Inbox size={22} className="text-subtle" />
          <p className="text-sm text-muted-foreground">No high-priority activity yet.</p>
        </div>
      ) : (
        <div className="flex flex-col">
          {notifications.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 py-3 border-b border-border-subtle last:border-b-0"
            >
              <span
                className={cn(
                  'mt-1.5 block h-2 w-2 shrink-0 rounded-full',
                  item.importance === 'CRITICAL' ? 'bg-destructive' : 'bg-primary',
                )}
                aria-hidden
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-base text-heading">{item.title}</p>
                {item.body && <p className="text-sm text-muted-foreground">{item.body}</p>}
                <p className="mt-0.5 text-sm text-subtle">{timeAgo(item.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

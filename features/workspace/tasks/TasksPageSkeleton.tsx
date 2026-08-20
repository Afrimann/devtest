'use client'

import { Skeleton } from '@/components/ui/skeleton'

/**
 * Mirrors the real layout — header, five stat tiles, one control row, and a
 * grouped list container — so nothing shifts when data arrives.
 */
export default function TasksPageSkeleton() {
  return (
    <div
      className="flex flex-col min-h-0 flex-1 overflow-y-auto"
      style={{ backgroundColor: 'var(--color-surface-muted)' }}
    >
      <div className="p-4 sm:p-6 flex flex-col gap-5" data-testid="tasks-page-skeleton">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[70px] rounded-2xl" />
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Skeleton className="h-9 flex-1 sm:max-w-md rounded-lg" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-36 rounded-lg" />
            <Skeleton className="h-9 w-16 rounded-lg" />
            <Skeleton className="h-9 w-40 rounded-lg" />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border-card bg-surface">
          <div className="border-b border-border-subtle bg-surface-muted px-4 py-2">
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="divide-y divide-border-subtle">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-4 w-14" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

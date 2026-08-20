'use client'

export default function TasksPageSkeleton() {
  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5" data-testid="tasks-page-skeleton">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="h-6 w-28 animate-pulse rounded bg-surface-hover" />
          <div className="h-4 w-56 animate-pulse rounded bg-surface-hover" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-xl bg-surface-hover" />
      </div>
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-8 w-20 animate-pulse rounded-lg bg-surface-hover" />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-hover" />
        ))}
      </div>
    </div>
  )
}

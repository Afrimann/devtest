'use client'

export function CareCadencesOverviewSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      data-testid="care-cadences-overview-skeleton"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-2xl border border-border-card bg-surface px-5 py-4"
        >
          <div className="h-10 w-10 animate-pulse rounded-xl bg-surface-hover" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-5 w-10 animate-pulse rounded bg-surface-hover" />
            <div className="h-3 w-20 animate-pulse rounded bg-surface-hover" />
          </div>
        </div>
      ))}
    </div>
  )
}

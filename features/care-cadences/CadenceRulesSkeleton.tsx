'use client'

export function CadenceRulesSkeleton() {
  return (
    <div className="flex flex-col gap-4" data-testid="cadence-rules-skeleton">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-border-card bg-surface p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex flex-col gap-2 flex-1">
              <div className="h-5 w-36 animate-pulse rounded bg-surface-hover" />
              <div className="h-3 w-full max-w-md animate-pulse rounded bg-surface-hover" />
            </div>
            <div className="h-8 w-20 animate-pulse rounded-lg bg-surface-hover" />
          </div>
          <div className="flex gap-2">
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-7 w-14 animate-pulse rounded-full bg-surface-hover" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

'use client'

import { AlertTriangle, Clock, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCareSummary } from '@/lib/hooks/useCareCadences'
import { CareCadencesOverviewSkeleton } from './CareCadencesOverviewSkeleton'

export { CareCadencesOverviewSkeleton } from './CareCadencesOverviewSkeleton'

const SUMMARY_META: {
  key: 'due' | 'overdue' | 'attention'
  label: string
  sub: string
  icon: LucideIcon
}[] = [
  { key: 'due', label: 'Due (nudges)', sub: 'NUDGE severity', icon: Zap },
  { key: 'overdue', label: 'Overdue', sub: 'Attention + urgent', icon: AlertTriangle },
  { key: 'attention', label: 'Cadences tracked', sub: 'Active policies', icon: Clock },
]

export default function CareCadencesOverview() {
  const { data, isLoading, isError } = useCareSummary()
  const summary = data?.data

  if (isLoading) return <CareCadencesOverviewSkeleton />

  if (isError || !summary) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        Could not load care summary. Check that you have contact read access.
      </p>
    )
  }

  const values = {
    due: summary.due,
    overdue: summary.overdue,
    attention: summary.byCadence.length,
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SUMMARY_META.map(({ key, label, sub, icon: Icon }) => (
          <div
            key={key}
            className="flex items-center gap-4 rounded-2xl border border-border-card bg-surface px-5 py-4"
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--color-success-muted)' }}
            >
              <Icon size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-xl font-bold leading-none text-heading">{values[key]}</p>
              <p className="mt-1 text-sm text-subtle">{label}</p>
            </div>
            <p className="ml-auto text-sm font-medium text-primary">{sub}</p>
          </div>
        ))}
      </div>

      {summary.byCadence.length > 0 && (
        <div className="rounded-2xl border border-border-card bg-surface overflow-hidden">
          <div className="border-b border-border-subtle px-4 py-3">
            <h3 className="text-sm font-semibold text-heading">By cadence</h3>
          </div>
          <ul className="divide-y divide-border-subtle">
            {summary.byCadence.map((row) => (
              <li
                key={row.key}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <span className="font-medium text-heading">{row.name}</span>
                <span className="text-muted-foreground">
                  {row.due} due · {row.overdue} overdue
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

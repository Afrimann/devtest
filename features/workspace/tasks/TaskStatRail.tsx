'use client'

import { Skeleton } from '@/components/ui/skeleton'
import type { TaskStatusCounts } from '@/lib/hooks/useTasks'
import { TASK_STATUSES, TASK_STATUS_LABELS } from '@/lib/types/task.types'
import type { StatusFilter } from './TasksToolbar'

interface TaskStatRailProps {
  value: StatusFilter
  onChange: (value: StatusFilter) => void
  counts: TaskStatusCounts
  isLoading?: boolean
}

/**
 * The status filter, rendered as the page's headline metrics.
 *
 * These used to be two separate things — four inert stat cards and a row of
 * status pills showing the same four numbers. Merging them removes the
 * duplication and makes the biggest targets on the page the most-used filter.
 */
export default function TaskStatRail({ value, onChange, counts, isLoading }: TaskStatRailProps) {
  const tiles: { key: StatusFilter; label: string; count: number }[] = [
    { key: 'ALL', label: 'All tasks', count: counts.all },
    ...TASK_STATUSES.map((status) => ({
      key: status as StatusFilter,
      label: TASK_STATUS_LABELS[status],
      count: counts[status],
    })),
  ]

  return (
    <div role="radiogroup" aria-label="Filter by status" className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {tiles.map((tile) => {
        const isActive = tile.key === value
        return (
          <button
            key={String(tile.key)}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(tile.key)}
            className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
              isActive
                ? 'border-primary bg-surface-active'
                : 'border-border-card bg-surface hover:bg-surface-hover'
            }`}
          >
            {isLoading ? (
              <Skeleton className="h-6 w-10" />
            ) : (
              <p className="text-lg font-bold text-heading">{tile.count}</p>
            )}
            <p className={`text-sm mt-0.5 ${isActive ? 'text-primary font-medium' : 'text-subtle'}`}>
              {tile.label}
            </p>
          </button>
        )
      })}
    </div>
  )
}

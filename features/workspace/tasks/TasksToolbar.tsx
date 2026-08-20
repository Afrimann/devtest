'use client'

import { Search, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { TaskStatus, TaskType } from '@/lib/types/task.types'
import {
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  TASK_TYPES,
  TASK_TYPE_LABELS,
} from '@/lib/types/task.types'

export type StatusFilter = 'ALL' | TaskStatus
export type TypeFilter = 'ALL' | TaskType
export type AssigneeFilter = 'all' | 'mine'

export const STATUS_FILTERS: StatusFilter[] = ['ALL', ...TASK_STATUSES]
export const TYPE_FILTERS: TypeFilter[] = ['ALL', ...TASK_TYPES]

interface TasksToolbarProps {
  search: string
  onSearchChange: (v: string) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (v: StatusFilter) => void
  statusCounts: Record<string, number>
  typeFilter: TypeFilter
  onTypeFilterChange: (v: TypeFilter) => void
  typeCounts: Record<string, number>
  assigneeFilter: AssigneeFilter
  onAssigneeFilterChange: (v: AssigneeFilter) => void
}

export default function TasksToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  statusCounts,
  typeFilter,
  onTypeFilterChange,
  typeCounts,
  assigneeFilter,
  onAssigneeFilterChange,
}: TasksToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle"
            />
            <Input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title, contact..."
              className="pl-9 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--color-subtle)' }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            type="button"
            className="flex items-center justify-center rounded-lg border transition-colors duration-150 shrink-0"
            style={{
              width: 36,
              height: 36,
              color: 'var(--color-muted)',
              borderColor: 'var(--color-border)',
            }}
            title="Advanced filters"
          >
            <Filter size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {STATUS_FILTERS.map((status) => {
            const isActive = status === statusFilter
            const label =
              status === 'ALL'
                ? `All (${statusCounts.ALL ?? 0})`
                : TASK_STATUS_LABELS[status]
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusFilterChange(status)}
                className="rounded-lg shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm border"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-surface)',
                        borderColor: 'var(--color-primary)',
                      }
                    : {
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-body)',
                        borderColor: 'var(--color-border)',
                      }
                }
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'mine', label: 'Mine' },
          ] as const
        ).map(({ key, label }) => {
          const isActive = assigneeFilter === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onAssigneeFilterChange(key)}
              className="rounded-lg shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm border"
              style={
                isActive
                  ? {
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-surface)',
                      borderColor: 'var(--color-primary)',
                    }
                  : {
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-body)',
                      borderColor: 'var(--color-border)',
                    }
              }
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {TYPE_FILTERS.map((type) => {
          const isActive = type === typeFilter
          const label =
            type === 'ALL' ? 'All types' : `${TASK_TYPE_LABELS[type]} (${typeCounts[type] ?? 0})`
          return (
            <button
              key={type}
              type="button"
              onClick={() => onTypeFilterChange(type)}
              className="rounded-lg shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm border"
              style={
                isActive
                  ? {
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-surface)',
                      borderColor: 'var(--color-primary)',
                    }
                  : {
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-body)',
                      borderColor: 'var(--color-border)',
                    }
              }
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

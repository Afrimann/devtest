'use client'

import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { TaskStatus, TaskType } from '@/lib/types/task.types'
import { TASK_TYPES, TASK_TYPE_LABELS } from '@/lib/types/task.types'

export type StatusFilter = 'ALL' | TaskStatus
export type TypeFilter = 'ALL' | TaskType
export type AssigneeFilter = 'all' | 'mine'
export type TaskSort = 'due' | 'created'

export const TYPE_FILTERS: TypeFilter[] = ['ALL', ...TASK_TYPES]

const SORT_LABELS: Record<TaskSort, string> = {
  due: 'Due date',
  created: 'Recently added',
}

interface TasksToolbarProps {
  search: string
  onSearchChange: (v: string) => void
  typeFilter: TypeFilter
  onTypeFilterChange: (v: TypeFilter) => void
  assigneeFilter: AssigneeFilter
  onAssigneeFilterChange: (v: AssigneeFilter) => void
  sort: TaskSort
  onSortChange: (v: TaskSort) => void
}

/**
 * One control row. Status moved out to the stat rail, so search, type,
 * assignee and sort all fit on a single line instead of three pill rows.
 *
 * Type counts are deliberately not shown here: they would be counts of the
 * unfiltered list and would contradict the visible results whenever a status
 * or assignee filter is active.
 */
export default function TasksToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  sort,
  onSortChange,
}: TasksToolbarProps) {
  const mine = assigneeFilter === 'mine'

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1 sm:max-w-md">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle"
        />
        <Input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks or contacts..."
          className="pl-9 pr-8"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-subtle hover:text-body transition-colors"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={typeFilter}
          onValueChange={(v) => onTypeFilterChange(v as TypeFilter)}
        >
          <SelectTrigger className="h-9 w-36" aria-label="Filter by type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_FILTERS.map((type) => (
              <SelectItem key={type} value={type}>
                {type === 'ALL' ? 'All types' : TASK_TYPE_LABELS[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <button
          type="button"
          role="switch"
          aria-checked={mine}
          onClick={() => onAssigneeFilterChange(mine ? 'all' : 'mine')}
          className={`h-9 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
            mine
              ? 'border-primary bg-primary text-white'
              : 'border-border bg-surface text-body hover:bg-surface-hover'
          }`}
        >
          Mine
        </button>

        <Select value={sort} onValueChange={(v) => onSortChange(v as TaskSort)}>
          <SelectTrigger className="h-9 w-40" aria-label="Sort tasks">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_LABELS) as TaskSort[]).map((key) => (
              <SelectItem key={key} value={key}>
                {SORT_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

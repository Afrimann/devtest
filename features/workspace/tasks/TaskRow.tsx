'use client'

import { ChevronRight, Phone, MapPin, MessageSquare, Heart, type LucideIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Checkbox } from '@/components/ui/checkbox'
import type { Task, TaskType } from '@/lib/types/task.types'
import { TASK_STATUS } from '@/lib/types/task.types'
import { bucketForTask } from './task-grouping'
import {
  contactBriefLabel,
  relativeDueLabel,
  taskTypeLabel,
  userBriefLabel,
} from './task-format'

const TYPE_ICON: Record<TaskType, LucideIcon> = {
  CALL: Phone,
  VISIT: MapPin,
  MESSAGE: MessageSquare,
  PRAYER: Heart,
}

interface TaskRowProps {
  task: Task
  onOpen: (task: Task) => void
  /** Omitted when the viewer may not change this task's status. */
  onToggleComplete?: (task: Task) => void
  isUpdating?: boolean
}

export default function TaskRow({ task, onOpen, onToggleComplete, isUpdating }: TaskRowProps) {
  const Icon = TYPE_ICON[task.type]
  const bucket = bucketForTask(task)
  const overdue = bucket === 'overdue'
  const dueToday = bucket === 'today'
  const completed = task.status === TASK_STATUS.COMPLETED
  const cancelled = task.status === TASK_STATUS.CANCELLED
  const settled = completed || cancelled

  // Urgency, not task type, earns the colour here — it is the only thing on
  // the row that changes what the user should do next.
  const accent = overdue
    ? 'var(--color-destructive)'
    : dueToday
      ? 'var(--color-warning-text)'
      : 'transparent'

  const assignee = task.assignedMember
  const assigneeName = userBriefLabel(assignee)

  return (
    <div
      className="group relative flex items-center gap-3 pl-4 pr-3 py-3 transition-colors hover:bg-surface-hover"
      style={{ boxShadow: `inset 3px 0 0 0 ${accent}` }}
    >
      {onToggleComplete ? (
        <Checkbox
          checked={completed}
          disabled={isUpdating || cancelled}
          onCheckedChange={() => onToggleComplete(task)}
          aria-label={completed ? `Reopen ${task.title}` : `Mark ${task.title} complete`}
          className="shrink-0"
        />
      ) : (
        <span className="w-4 shrink-0" aria-hidden="true" />
      )}

      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: 'var(--color-success-muted)' }}
      >
        <Icon size={17} className="text-primary" aria-label={taskTypeLabel(task.type)} />
      </div>

      <button
        type="button"
        onClick={() => onOpen(task)}
        className="min-w-0 flex-1 text-left"
      >
        <p
          className={`truncate text-base font-semibold ${
            settled ? 'text-muted-foreground line-through' : 'text-heading'
          }`}
        >
          {task.title}
        </p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {contactBriefLabel(task.contact)}
        </p>
      </button>

      <div className="hidden sm:flex items-center gap-2 shrink-0" title={`Assigned to ${assigneeName}`}>
        <Avatar className="h-6 w-6">
          <AvatarImage src={assignee?.image ?? undefined} alt="" />
          <AvatarFallback className="bg-surface-hover text-body text-sm">
            {assigneeName.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>

      <span
        className="shrink-0 text-sm font-medium tabular-nums text-right"
        style={{
          color: overdue
            ? 'var(--color-destructive)'
            : dueToday
              ? 'var(--color-warning-text)'
              : 'var(--color-subtle)',
        }}
      >
        {relativeDueLabel(task.dueAt)}
      </span>

      <ChevronRight
        size={16}
        className="shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />
    </div>
  )
}

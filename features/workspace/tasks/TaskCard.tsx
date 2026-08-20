'use client'

import { Phone, MapPin, MessageSquare, Heart, type LucideIcon } from 'lucide-react'
import type { Task, TaskType } from '@/lib/types/task.types'
import { TASK_STATUS } from '@/lib/types/task.types'
import {
  contactBriefLabel,
  formatTaskDueAt,
  isTaskOverdue,
  taskStatusLabel,
  taskTypeLabel,
  userBriefLabel,
} from './task-format'

const TYPE_ICON: Record<TaskType, LucideIcon> = {
  CALL: Phone,
  VISIT: MapPin,
  MESSAGE: MessageSquare,
  PRAYER: Heart,
}

interface TaskCardProps {
  task: Task
  onOpen: (task: Task) => void
}

export default function TaskCard({ task, onOpen }: TaskCardProps) {
  const Icon = TYPE_ICON[task.type]
  const overdue = isTaskOverdue(task)

  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className="w-full rounded-2xl border border-border-card bg-surface p-4 text-left transition-colors hover:bg-surface-hover"
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: 'var(--color-success-muted)' }}
        >
          <Icon size={18} className="text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-heading">{task.title}</h3>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {taskTypeLabel(task.type)}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor:
                  task.status === TASK_STATUS.COMPLETED
                    ? 'var(--color-success-muted)'
                    : task.status === TASK_STATUS.CANCELLED
                      ? 'var(--color-surface-hover)'
                      : overdue
                        ? 'var(--color-destructive-muted)'
                        : 'var(--color-warning-muted)',
                color:
                  task.status === TASK_STATUS.COMPLETED
                    ? 'var(--color-success-text)'
                    : task.status === TASK_STATUS.CANCELLED
                      ? 'var(--color-muted)'
                      : overdue
                        ? 'var(--color-destructive)'
                        : 'var(--color-warning-text)',
              }}
            >
              {taskStatusLabel(task.status)}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground truncate">
            {contactBriefLabel(task.contact)}
            {' · '}
            {userBriefLabel(task.assignedMember)}
          </p>
          <p className="mt-1 text-xs text-subtle">
            {formatTaskDueAt(task.dueAt)}
            {overdue ? ' · Overdue' : ''}
          </p>
        </div>
      </div>
    </button>
  )
}

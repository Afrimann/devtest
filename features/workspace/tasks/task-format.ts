import type { Task, TaskStatus, TaskType, TaskUserBrief } from '@/lib/types/task.types'
import { TASK_STATUS, TASK_STATUS_LABELS, TASK_TYPE_LABELS } from '@/lib/types/task.types'

export function formatTaskDueAt(dueAt: string | null): string {
  if (!dueAt) return 'No due date'
  const date = new Date(dueAt)
  if (Number.isNaN(date.getTime())) return dueAt
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Compact, human due label for a list row — "4:00 PM", "Tomorrow", "3d ago",
 * "12 Mar". The row is scanned vertically, so this stays short; the full
 * timestamp lives in the detail dialog via {@link formatTaskDueAt}.
 */
export function relativeDueLabel(dueAt: string | null, now: Date = new Date()): string {
  if (!dueAt) return '—'
  const due = new Date(dueAt)
  if (Number.isNaN(due.getTime())) return '—'

  const startOfDay = (d: Date) => {
    const copy = new Date(d)
    copy.setHours(0, 0, 0, 0)
    return copy
  }
  const MS_PER_DAY = 24 * 60 * 60 * 1000
  const days = Math.round(
    (startOfDay(due).getTime() - startOfDay(now).getTime()) / MS_PER_DAY,
  )

  if (days === 0) {
    return due.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  }
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  if (days < 0) return `${Math.abs(days)}d ago`
  if (days <= 7) return due.toLocaleDateString(undefined, { weekday: 'short' })
  return due.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function isTaskOverdue(task: Task): boolean {
  if (!task.dueAt || task.status === TASK_STATUS.COMPLETED || task.status === TASK_STATUS.CANCELLED) return false
  const due = new Date(task.dueAt)
  if (Number.isNaN(due.getTime())) return false
  return due.getTime() < Date.now()
}

export function taskTypeLabel(type: TaskType): string {
  return TASK_TYPE_LABELS[type]
}

export function taskStatusLabel(status: TaskStatus): string {
  return TASK_STATUS_LABELS[status]
}

export function userBriefLabel(user: TaskUserBrief | undefined | null): string {
  if (!user) return 'Unknown'
  return user.username || user.email
}

export function contactBriefLabel(contact: {
  firstName: string
  lastName?: string | null
}): string {
  return [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Unnamed'
}

/** Value for `<input type="datetime-local" />` from an ISO string. */
export function toDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Convert datetime-local value to ISO, or null if empty. */
export function fromDatetimeLocalValue(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

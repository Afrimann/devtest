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

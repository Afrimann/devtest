import type { Task } from '@/lib/types/task.types'
import { TASK_STATUS } from '@/lib/types/task.types'

/**
 * Buckets a task list by how soon it is due. A follow-up list's natural spine
 * is temporal, so the page groups on this rather than showing a flat list in
 * whatever order the API returned.
 *
 * `now` is injected rather than read from Date.now() so the boundaries are
 * testable.
 */
export type DueBucket = 'overdue' | 'today' | 'tomorrow' | 'thisWeek' | 'later' | 'none'

export const DUE_BUCKET_ORDER: DueBucket[] = [
  'overdue',
  'today',
  'tomorrow',
  'thisWeek',
  'later',
  'none',
]

export const DUE_BUCKET_LABELS: Record<DueBucket, string> = {
  overdue: 'Overdue',
  today: 'Today',
  tomorrow: 'Tomorrow',
  thisWeek: 'This week',
  later: 'Later',
  none: 'No due date',
}

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function daysBetween(from: Date, to: Date): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY)
}

/**
 * A task that is finished is never "overdue" no matter how old its due date —
 * it drops into the bucket its date falls in, so completed work stays where
 * the user expects to find it.
 */
export function bucketForTask(task: Task, now: Date = new Date()): DueBucket {
  if (!task.dueAt) return 'none'
  const due = new Date(task.dueAt)
  if (Number.isNaN(due.getTime())) return 'none'

  const settled = task.status === TASK_STATUS.COMPLETED || task.status === TASK_STATUS.CANCELLED
  if (!settled && due.getTime() < now.getTime()) return 'overdue'

  const delta = daysBetween(now, due)
  if (delta < 0) return 'later' // settled task with a past date
  if (delta === 0) return 'today'
  if (delta === 1) return 'tomorrow'
  if (delta <= 7) return 'thisWeek'
  return 'later'
}

export interface TaskGroup {
  bucket: DueBucket
  label: string
  tasks: Task[]
}

/**
 * Groups tasks into display order, dropping empty buckets. Within a bucket
 * tasks sort by due date ascending; undated tasks fall back to newest first.
 */
export function groupTasks(tasks: Task[], now: Date = new Date()): TaskGroup[] {
  const byBucket = new Map<DueBucket, Task[]>()

  for (const task of tasks) {
    const bucket = bucketForTask(task, now)
    const existing = byBucket.get(bucket)
    if (existing) existing.push(task)
    else byBucket.set(bucket, [task])
  }

  return DUE_BUCKET_ORDER.flatMap((bucket) => {
    const group = byBucket.get(bucket)
    if (!group || group.length === 0) return []

    const sorted = [...group].sort((a, b) => {
      if (!a.dueAt && !b.dueAt) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      if (!a.dueAt) return 1
      if (!b.dueAt) return -1
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
    })

    return [{ bucket, label: DUE_BUCKET_LABELS[bucket], tasks: sorted }]
  })
}

/** Count of tasks that are past due and not yet settled. */
export function countOverdue(tasks: Task[], now: Date = new Date()): number {
  return tasks.reduce((total, task) => total + (bucketForTask(task, now) === 'overdue' ? 1 : 0), 0)
}

import { describe, it, expect } from 'vitest'
import {
  bucketForTask,
  groupTasks,
  countOverdue,
} from '@/features/workspace/tasks/task-grouping'
import { TASK_STATUS } from '@/lib/types/task.types'
import type { Task } from '@/lib/types/task.types'

// Built in local time on purpose: bucketing uses local day boundaries, since
// "today" means the viewer's today. UTC literals would make these assertions
// pass or fail depending on the machine's timezone.
function at(year: number, month: number, day: number, hour = 9): string {
  return new Date(year, month - 1, day, hour, 0, 0, 0).toISOString()
}

const NOW = new Date(2026, 7, 20, 12, 0, 0, 0) // 20 Aug 2026, local noon

function task(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    workspaceId: 'ws-1',
    contactId: 'c-1',
    assignedMemberId: 'mem-1',
    createdByUserId: 'user-1',
    type: 'CALL',
    title: 'Follow up',
    notes: null,
    dueAt: null,
    status: TASK_STATUS.OPEN,
    createdAt: at(2026, 8, 1),
    updatedAt: '2026-08-01T09:00:00.000Z',
    contact: { id: 'c-1', firstName: 'Jane', lastName: 'Doe', status: 1 },
    assignedMember: { id: 'mem-1', username: 'jane', email: 'jane@x.com', image: null },
    createdBy: { id: 'user-1', username: 'pastor', email: 'p@x.com', image: null },
    ...overrides,
  }
}

describe('bucketForTask', () => {
  it('buckets a past-due unfinished task as overdue', () => {
    expect(bucketForTask(task({ dueAt: at(2026, 8, 19) }), NOW)).toBe('overdue')
  })

  it('never marks a completed task overdue, however old', () => {
    const done = task({ dueAt: at(2026, 1, 1), status: TASK_STATUS.COMPLETED })
    expect(bucketForTask(done, NOW)).not.toBe('overdue')
  })

  it('never marks a cancelled task overdue', () => {
    const cancelled = task({ dueAt: at(2026, 1, 1), status: TASK_STATUS.CANCELLED })
    expect(bucketForTask(cancelled, NOW)).not.toBe('overdue')
  })

  it('treats later-the-same-day as today, not overdue', () => {
    expect(bucketForTask(task({ dueAt: at(2026, 8, 20, 23) }), NOW)).toBe('today')
  })

  it('buckets the next calendar day as tomorrow', () => {
    expect(bucketForTask(task({ dueAt: at(2026, 8, 21, 8) }), NOW)).toBe('tomorrow')
  })

  it('buckets within a week as thisWeek and beyond as later', () => {
    expect(bucketForTask(task({ dueAt: at(2026, 8, 25, 8) }), NOW)).toBe('thisWeek')
    expect(bucketForTask(task({ dueAt: at(2026, 9, 30, 8) }), NOW)).toBe('later')
  })

  it('buckets a missing or unparseable due date as none', () => {
    expect(bucketForTask(task({ dueAt: null }), NOW)).toBe('none')
    expect(bucketForTask(task({ dueAt: 'not-a-date' }), NOW)).toBe('none')
  })
})

describe('groupTasks', () => {
  it('omits empty buckets and orders groups overdue-first', () => {
    const groups = groupTasks(
      [
        task({ id: 'later', dueAt: at(2026, 9, 30, 8) }),
        task({ id: 'overdue', dueAt: at(2026, 8, 1, 8) }),
        task({ id: 'today', dueAt: at(2026, 8, 20, 18) }),
      ],
      NOW,
    )

    expect(groups.map((g) => g.bucket)).toEqual(['overdue', 'today', 'later'])
  })

  it('sorts by due date ascending within a bucket', () => {
    const groups = groupTasks(
      [
        task({ id: 'b', dueAt: at(2026, 8, 25, 8) }),
        task({ id: 'a', dueAt: at(2026, 8, 23, 8) }),
      ],
      NOW,
    )

    expect(groups[0].tasks.map((t) => t.id)).toEqual(['a', 'b'])
  })

  it('falls back to newest-first for undated tasks', () => {
    const groups = groupTasks(
      [
        task({ id: 'old', dueAt: null, createdAt: at(2026, 8, 1) }),
        task({ id: 'new', dueAt: null, createdAt: at(2026, 8, 10) }),
      ],
      NOW,
    )

    expect(groups[0].tasks.map((t) => t.id)).toEqual(['new', 'old'])
  })

  it('returns nothing for an empty list', () => {
    expect(groupTasks([], NOW)).toEqual([])
  })
})

describe('countOverdue', () => {
  it('counts only unfinished past-due tasks', () => {
    const count = countOverdue(
      [
        task({ id: '1', dueAt: at(2026, 8, 1, 8) }),
        task({ id: '2', dueAt: at(2026, 8, 2, 8) }),
        task({ id: '3', dueAt: at(2026, 8, 1, 8), status: TASK_STATUS.COMPLETED }),
        task({ id: '4', dueAt: at(2026, 9, 1, 8) }),
      ],
      NOW,
    )

    expect(count).toBe(2)
  })
})

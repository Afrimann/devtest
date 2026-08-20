/** Task API types — see temp.md */

export type TaskType = 'CALL' | 'VISIT' | 'MESSAGE' | 'PRAYER'

/** Numeric status used by the API: 1 = Open … 4 = Cancelled. */
export type TaskStatus = 1 | 2 | 3 | 4

export const TASK_STATUS = {
  OPEN: 1,
  IN_PROGRESS: 2,
  COMPLETED: 3,
  CANCELLED: 4,
} as const satisfies Record<string, TaskStatus>

export type TaskUserBrief = {
  id: string
  username: string | null
  email: string
  image: string | null
}

export type TaskContactBrief = {
  id: string
  firstName: string
  lastName: string
  status: number
}

export type TaskStatusHistory = {
  id: string
  taskId: string
  fromStatus: TaskStatus | null
  toStatus: TaskStatus
  changedByUserId: string
  note: string | null
  createdAt: string
  changedBy: TaskUserBrief
}

export type Task = {
  id: string
  workspaceId: string
  contactId: string
  assignedMemberId: string
  createdByUserId: string
  type: TaskType
  title: string
  notes: string | null
  dueAt: string | null
  status: TaskStatus
  createdAt: string
  updatedAt: string
  contact: TaskContactBrief
  assignedMember: TaskUserBrief
  createdBy: TaskUserBrief
}

export type TaskDetail = Task & {
  statusHistory: TaskStatusHistory[]
}

export type CreateTaskPayload = {
  title: string
  type: TaskType
  contactId: string
  assignedMemberId: string
  notes?: string | null
  dueAt?: string | null
}

export type UpdateTaskPayload = {
  title?: string
  type?: TaskType
  contactId?: string
  assignedMemberId?: string
  notes?: string | null
  dueAt?: string | null
}

export type UpdateTaskStatusPayload = {
  status: TaskStatus
  note?: string | null
}

export type ListTasksQuery = {
  limit?: number
  offset?: number
  q?: string
  status?: TaskStatus
  type?: TaskType
  contactId?: string
  assignedMemberId?: string
}

export type TaskResponse = { data: Task }

export type TaskDetailResponse = { data: TaskDetail }

export type TasksListResponse = {
  data: Task[]
  totalRecords: number
}

export const TASK_TYPES: TaskType[] = ['CALL', 'VISIT', 'MESSAGE', 'PRAYER']

export const TASK_STATUSES: TaskStatus[] = [
  TASK_STATUS.OPEN,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.COMPLETED,
  TASK_STATUS.CANCELLED,
]

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  CALL: 'Call',
  VISIT: 'Visit',
  MESSAGE: 'Message',
  PRAYER: 'Prayer',
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TASK_STATUS.OPEN]: 'Open',
  [TASK_STATUS.IN_PROGRESS]: 'In progress',
  [TASK_STATUS.COMPLETED]: 'Completed',
  [TASK_STATUS.CANCELLED]: 'Cancelled',
}

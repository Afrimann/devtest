import { apiRequest } from '@/lib/api/api-client'
import type {
  CreateTaskPayload,
  ListTasksQuery,
  TaskDetailResponse,
  TaskResponse,
  TasksListResponse,
  UpdateTaskPayload,
  UpdateTaskStatusPayload,
} from '@/lib/types/task.types'

function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

/** API max is 100; use for unpaginated list UIs. */
export const FULL_TASK_LIST_LIMIT = 100

export const taskRepository = {
  list: (workspaceId: string, params: ListTasksQuery = {}) =>
    apiRequest<TasksListResponse>(
      `/api/workspaces/${workspaceId}/tasks${toQueryString(params)}`,
      { authenticated: true },
    ),

  get: (workspaceId: string, taskId: string) =>
    apiRequest<TaskDetailResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}`, {
      authenticated: true,
    }),

  create: (workspaceId: string, payload: CreateTaskPayload) =>
    apiRequest<TaskResponse>(`/api/workspaces/${workspaceId}/tasks`, {
      method: 'POST',
      body: payload,
      authenticated: true,
    }),

  update: (workspaceId: string, taskId: string, payload: UpdateTaskPayload) =>
    apiRequest<TaskResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}`, {
      method: 'PATCH',
      body: payload,
      authenticated: true,
    }),

  updateStatus: (workspaceId: string, taskId: string, payload: UpdateTaskStatusPayload) =>
    apiRequest<TaskDetailResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: payload,
      authenticated: true,
    }),

  remove: (workspaceId: string, taskId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/tasks/${taskId}`, {
      method: 'DELETE',
      authenticated: true,
    }),
}

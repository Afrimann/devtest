'use client'

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import { taskRepository } from '@/lib/repositories/task.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import type {
  CreateTaskPayload,
  ListTasksQuery,
  TaskStatus,
  UpdateTaskPayload,
  UpdateTaskStatusPayload,
} from '@/lib/types/task.types'
import { TASK_STATUS_LABELS, TASK_STATUSES } from '@/lib/types/task.types'

export function useTasks(filters: ListTasksQuery = {}) {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)

  return useQuery({
    queryKey: ['tasks', workspaceId, filters],
    queryFn: () => taskRepository.list(workspaceId!, filters),
    enabled: !!workspaceId,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  })
}

/** Filters that apply alongside a status facet (everything except status). */
export type TaskFacetFilters = Omit<ListTasksQuery, 'status' | 'limit' | 'offset'>

export type TaskStatusCounts = {
  /** Total across every status, for the current sibling filters. */
  all: number
} & Record<TaskStatus, number>

/**
 * Exact per-status counts for the stat rail.
 *
 * Counting a fetched page client-side is wrong twice over: the list is capped
 * at the API's max limit, and it only reflects the rows for the *current*
 * status, so the other tiles would contradict what clicking them shows.
 * Instead each facet asks the server for one row and reads `totalRecords`,
 * which is the true total for that filter combination.
 */
export function useTaskStatusCounts(base: TaskFacetFilters = {}) {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const facets: (TaskStatus | undefined)[] = [undefined, ...TASK_STATUSES]

  const results = useQueries({
    queries: facets.map((status) => {
      const filters: ListTasksQuery = { ...base, status, limit: 1, offset: 0 }
      return {
        queryKey: ['tasks', workspaceId, filters],
        queryFn: () => taskRepository.list(workspaceId!, filters),
        enabled: !!workspaceId,
        staleTime: 60 * 1000,
      }
    }),
  })

  const [allResult, ...statusResults] = results
  const counts = {
    all: allResult?.data?.totalRecords ?? 0,
  } as TaskStatusCounts
  TASK_STATUSES.forEach((status, i) => {
    counts[status] = statusResults[i]?.data?.totalRecords ?? 0
  })

  return {
    counts,
    isLoading: results.some((r) => r.isLoading),
  }
}

export function useTask(taskId: string | undefined) {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)

  return useQuery({
    queryKey: ['tasks', workspaceId, taskId],
    queryFn: () => taskRepository.get(workspaceId!, taskId!),
    enabled: !!workspaceId && !!taskId,
    staleTime: 60 * 1000,
  })
}

export function useCreateTask() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskRepository.create(workspaceId!, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', workspaceId] })
      toast.success(`“${response.data.title}” created.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not create task. Please try again.'))
    },
  })
}

export function useUpdateTask() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: UpdateTaskPayload }) =>
      taskRepository.update(workspaceId!, taskId, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', workspaceId] })
      queryClient.setQueryData(['tasks', workspaceId, response.data.id], {
        data: { ...response.data, statusHistory: [] },
      })
      toast.success(`“${response.data.title}” updated.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update task. Please try again.'))
    },
  })
}

export function useUpdateTaskStatus() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: UpdateTaskStatusPayload }) =>
      taskRepository.updateStatus(workspaceId!, taskId, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', workspaceId] })
      queryClient.setQueryData(['tasks', workspaceId, response.data.id], response)
      toast.success(`Status updated to ${TASK_STATUS_LABELS[response.data.status].toLowerCase()}.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update task status. Please try again.'))
    },
  })
}

export function useDeleteTask() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: string) => taskRepository.remove(workspaceId!, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', workspaceId] })
      toast.success('Task deleted.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not delete task. Please try again.'))
    },
  })
}

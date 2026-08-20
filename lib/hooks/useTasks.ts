'use client'

import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { toast } from 'sonner'
import { taskRepository } from '@/lib/repositories/task.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import type {
  CreateTaskPayload,
  ListTasksQuery,
  UpdateTaskPayload,
  UpdateTaskStatusPayload,
} from '@/lib/types/task.types'
import { TASK_STATUS_LABELS } from '@/lib/types/task.types'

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

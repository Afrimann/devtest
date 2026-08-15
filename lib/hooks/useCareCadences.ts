'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { careCadenceRepository } from '@/lib/repositories/care-cadence.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import type { CreateCareCadencePayload, UpdateCareCadencePayload } from '@/lib/types/care-cadence.types'

export function useCareCadences() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)

  return useQuery({
    queryKey: ['care-cadences', workspaceId],
    queryFn: () => careCadenceRepository.list(workspaceId!),
    enabled: !!workspaceId,
    staleTime: 60 * 1000,
  })
}

export function useCareCadence(cadenceId: string | undefined) {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)

  return useQuery({
    queryKey: ['care-cadences', workspaceId, cadenceId],
    queryFn: () => careCadenceRepository.get(workspaceId!, cadenceId!),
    enabled: !!workspaceId && !!cadenceId,
    staleTime: 60 * 1000,
  })
}

export function useCareSummary() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)

  return useQuery({
    queryKey: ['care-summary', workspaceId],
    queryFn: () => careCadenceRepository.summary(workspaceId!),
    enabled: !!workspaceId,
    staleTime: 30 * 1000,
  })
}

export function useCreateCareCadence() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCareCadencePayload) =>
      careCadenceRepository.create(workspaceId!, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['care-cadences', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['care-summary', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['contacts', workspaceId] })
      queryClient.setQueryData(['care-cadences', workspaceId, response.data.id], response)
      toast.success(`“${response.data.name}” created.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not create care cadence. Please try again.'))
    },
  })
}

export function useUpdateCareCadence() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      cadenceId,
      payload,
    }: {
      cadenceId: string
      payload: UpdateCareCadencePayload
    }) => careCadenceRepository.update(workspaceId!, cadenceId, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['care-cadences', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['care-summary', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['contacts', workspaceId] })
      queryClient.setQueryData(['care-cadences', workspaceId, response.data.id], response)
      toast.success(`“${response.data.name}” updated.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update care cadence. Please try again.'))
    },
  })
}

export function useDeleteCareCadence() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cadenceId: string) => careCadenceRepository.remove(workspaceId!, cadenceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-cadences', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['care-summary', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['contacts', workspaceId] })
      toast.success('Care cadence deleted.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not delete care cadence. Please try again.'))
    },
  })
}

export function useResetCareCadences() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => careCadenceRepository.resetDefaults(workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-cadences', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['care-summary', workspaceId] })
      queryClient.invalidateQueries({ queryKey: ['contacts', workspaceId] })
      toast.success('Care cadences reset to defaults.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not reset care cadences. Please try again.'))
    },
  })
}

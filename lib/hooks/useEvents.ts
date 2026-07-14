'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { eventRepository } from '@/lib/repositories/event.repository'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { HttpError } from '@/lib/types/api.types'
import type { CreateEventRequest, UpdateEventRequest } from '@/lib/types/event.types'
import { addMockEvent, getMockEvents } from '@/lib/data/mock-events'

function errorMsg(error: unknown, fallback: string) {
  return error instanceof HttpError ? error.message : fallback
}

// TEMPORARY: the backend has no /api/workspaces/:id/events endpoints yet.
// Both hooks below fall back to lib/data/mock-events.ts on request failure
// so the feature is usable end to end before the real API exists. Delete
// the try/catch fallbacks (and mock-events.ts) once the endpoints ship.

export function useEvents() {
  const { accessToken } = useAuthStore()
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['events', workspace?.id],
    queryFn: async () => {
      try {
        return await eventRepository.getEvents(workspace!.id, useAuthStore.getState().accessToken!)
      } catch {
        return { data: getMockEvents() }
      }
    },
    enabled: !!accessToken && !!workspace?.id,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateEvent() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateEventRequest) => {
      const { accessToken } = useAuthStore.getState()
      try {
        return await eventRepository.createEvent(workspace!.id, data, accessToken!)
      } catch {
        return { data: addMockEvent(workspace!.id, data) }
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['events', workspace?.id] })
      toast.success(`${response.data.name} created.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not create event. Please try again.'))
    },
  })
}

export function useEvent(eventId: string, workspaceId: string) {
  const { accessToken } = useAuthStore()

  return useQuery({
    queryKey: ['events', workspaceId, eventId],
    queryFn: () =>
      eventRepository.getEventById(workspaceId, eventId, useAuthStore.getState().accessToken!),
    enabled: !!accessToken && !!workspaceId && !!eventId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useUpdateEvent() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEventRequest }) => {
      const { accessToken } = useAuthStore.getState()
      return eventRepository.updateEvent(workspace!.id, id, data, accessToken!)
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['events', workspace?.id] })
      queryClient.invalidateQueries({ queryKey: ['events', workspace?.id, response.data.id] })
      toast.success(`${response.data.name} updated.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update event. Please try again.'))
    },
  })
}

export function useDeleteEvent() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId: string) => {
      const { accessToken } = useAuthStore.getState()
      return eventRepository.deleteEvent(workspace!.id, eventId, accessToken!)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events', workspace?.id] })
      toast.success('Event deleted.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not delete event. Please try again.'))
    },
  })
}

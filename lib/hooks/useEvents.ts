'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { eventRepository } from '@/lib/repositories/event.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { CreateEventRequest, UpdateEventRequest } from '@/lib/types/event.types'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'

export interface CreateEventFormInput {
  name: string
  description?: string
  date: string
  time: string
  latitude: number
  longitude: number
  image: File
}

export type UpdateEventFormInput = Partial<CreateEventFormInput>

export function useEvents() {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['events', workspace?.id],
    queryFn: () => eventRepository.getEvents(workspace!.id),
    enabled: !!workspace?.id,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateEvent() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateEventFormInput) => {
      const payload: CreateEventRequest = data
      return eventRepository.createEvent(workspace!.id, payload)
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
  return useQuery({
    queryKey: ['events', workspaceId, eventId],
    queryFn: () => eventRepository.getEventById(workspaceId, eventId),
    enabled: !!workspaceId && !!eventId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useUpdateEvent() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEventFormInput }) => {
      const payload: UpdateEventRequest = data
      return eventRepository.updateEvent(workspace!.id, id, payload)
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
    mutationFn: (eventId: string) => eventRepository.deleteEvent(workspace!.id, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events', workspace?.id] })
      toast.success('Event deleted.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not delete event. Please try again.'))
    },
  })
}

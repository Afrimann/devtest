'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { eventRepository } from '@/lib/repositories/event.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { CreateEventRequest, PublicEventResponse, UpdateEventRequest } from '@/lib/types/event.types'
import { HttpError } from '@/lib/types/api.types'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import { writeLocalRsvp } from '@/lib/utils/event-subscriber'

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

export function usePublicEvent(eventId: string | undefined) {
  return useQuery({
    queryKey: ['events', 'public', eventId],
    queryFn: () => eventRepository.getPublicById(eventId!),
    enabled: !!eventId,
    staleTime: 2 * 60 * 1000,
    retry: false,
  })
}

export function usePublicEventSubscription(
  eventId: string | undefined,
  subscriberKey: string | undefined,
) {
  return useQuery({
    queryKey: ['events', 'public', eventId, 'subscription', subscriberKey],
    queryFn: async () => {
      try {
        const res = await eventRepository.getPublicSubscription(eventId!, subscriberKey!)
        return {
          data: {
            ...res.data,
            // 200 with a subscription record ⇒ subscribed unless API says otherwise.
            subscribed: res.data.subscribed !== false,
            eventId: res.data.eventId ?? eventId,
            subscriberKey: res.data.subscriberKey ?? subscriberKey,
          },
        }
      } catch (error) {
        // Not subscribed often comes back as 404 — treat as a clean miss.
        if (error instanceof HttpError && error.statusCode === 404) {
          return { data: { subscribed: false, eventId, subscriberKey } }
        }
        throw error
      }
    },
    enabled: !!eventId && !!subscriberKey,
    staleTime: 60 * 1000,
    retry: false,
  })
}

export function useSubscribePublicEvent(eventId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (subscriberKey: string) =>
      eventRepository.subscribePublic(eventId!, { subscriberKey }),
    onSuccess: (response, subscriberKey) => {
      writeLocalRsvp(eventId!, true)
      queryClient.setQueryData<PublicEventResponse>(['events', 'public', eventId], (prev) => {
        if (!prev?.data) return prev
        return {
          ...prev,
          data: {
            ...prev.data,
            subscriberCount: response.data.subscriberCount,
            subscriptionCount: response.data.subscriberCount,
          },
        }
      })
      queryClient.setQueryData(['events', 'public', eventId, 'subscription', subscriberKey], {
        data: {
          subscribed: true,
          eventId,
          subscriberKey,
        },
      })
      toast.success("You're on the list — see you there!")
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not save your RSVP. Please try again.'))
    },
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

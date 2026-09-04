import { apiRequest } from '../api/api-client'
import type {
  CreateEventRequest,
  CreateEventResponse,
  UpdateEventRequest,
  EventResponse,
  EventsResponse,
  PublicEventResponse,
  PublicEventSubscriptionStatusResponse,
  SubscribePublicEventRequest,
  SubscribePublicEventResponse,
} from '../types/event.types'

function toEventFormData(payload: CreateEventRequest | UpdateEventRequest): FormData {
  const body = new FormData()
  if (payload.name !== undefined) body.append('name', payload.name)
  if (payload.description) body.append('description', payload.description)
  if (payload.date !== undefined) body.append('date', payload.date)
  if (payload.time !== undefined) body.append('time', payload.time)
  if (payload.latitude !== undefined) body.append('latitude', String(payload.latitude))
  if (payload.longitude !== undefined) body.append('longitude', String(payload.longitude))
  if (payload.image) body.append('image', payload.image)
  return body
}

export const eventRepository = {
  getEvents: (workspaceId: string) =>
    apiRequest<EventsResponse>(`/api/workspaces/${workspaceId}/events`, { authenticated: true }),

  getEventById: (workspaceId: string, eventId: string) =>
    apiRequest<EventResponse>(`/api/workspaces/${workspaceId}/events/${eventId}`, { authenticated: true }),

  /** Unauthenticated event detail for the public share page. */
  getPublicById: (eventId: string) =>
    apiRequest<PublicEventResponse>(`/api/public/events/${eventId}`),

  /**
   * RSVP “I’m coming”. Identity is a client UUID (`subscriberKey`).
   * Backend should rate-limit by IP separately — do not use IP as the unique key.
   */
  subscribePublic: (eventId: string, body: SubscribePublicEventRequest) =>
    apiRequest<SubscribePublicEventResponse>(`/api/public/events/${eventId}/subscribe`, {
      method: 'POST',
      body,
    }),

  /** Whether this anonymous UUID already RSVP’d for the event. */
  getPublicSubscription: (eventId: string, subscriberKey: string) =>
    apiRequest<PublicEventSubscriptionStatusResponse>(
      `/api/public/events/${eventId}/subscriptions/${encodeURIComponent(subscriberKey)}`,
    ),

  createEvent: (workspaceId: string, payload: CreateEventRequest) =>
    apiRequest<CreateEventResponse>(`/api/workspaces/${workspaceId}/events`, {
      method: 'POST',
      body: toEventFormData(payload),
      authenticated: true,
    }),

  updateEvent: (workspaceId: string, eventId: string, payload: UpdateEventRequest) =>
    apiRequest<EventResponse>(`/api/workspaces/${workspaceId}/events/${eventId}`, {
      method: 'PATCH',
      body: toEventFormData(payload),
      authenticated: true,
    }),

  deleteEvent: (workspaceId: string, eventId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/events/${eventId}`, {
      method: 'DELETE',
      authenticated: true,
    }),
}

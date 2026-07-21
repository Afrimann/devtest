import { apiRequest } from '../api/api-client'
import type {
  CreateEventRequest,
  CreateEventResponse,
  UpdateEventRequest,
  EventResponse,
  EventsResponse,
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
  getEvents: (workspaceId: string, token: string) =>
    apiRequest<EventsResponse>(`/api/workspaces/${workspaceId}/events`, { token }),

  getEventById: (workspaceId: string, eventId: string, token: string) =>
    apiRequest<EventResponse>(`/api/workspaces/${workspaceId}/events/${eventId}`, { token }),

  createEvent: (workspaceId: string, payload: CreateEventRequest, token: string) =>
    apiRequest<CreateEventResponse>(`/api/workspaces/${workspaceId}/events`, {
      method: 'POST',
      body: toEventFormData(payload),
      token,
    }),

  updateEvent: (workspaceId: string, eventId: string, payload: UpdateEventRequest, token: string) =>
    apiRequest<EventResponse>(`/api/workspaces/${workspaceId}/events/${eventId}`, {
      method: 'PATCH',
      body: toEventFormData(payload),
      token,
    }),

  deleteEvent: (workspaceId: string, eventId: string, token: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/events/${eventId}`, {
      method: 'DELETE',
      token,
    }),
}

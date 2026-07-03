import { apiRequest } from '../api/api-client'
import type { CreateEventRequest, CreateEventResponse, EventsResponse } from '../types/event.types'

export const eventRepository = {
  getEvents: (workspaceId: string, token: string) =>
    apiRequest<EventsResponse>(`/api/workspaces/${workspaceId}/events`, { token }),

  createEvent: (workspaceId: string, payload: CreateEventRequest, token: string) => {
    const body = new FormData()
    body.append('name', payload.name)
    if (payload.description) body.append('description', payload.description)
    body.append('date', payload.date)
    body.append('time', payload.time)
    body.append('location', payload.location)
    if (payload.flyer) body.append('flyer', payload.flyer)

    return apiRequest<CreateEventResponse>(`/api/workspaces/${workspaceId}/events`, {
      method: 'POST',
      body,
      token,
    })
  },
}

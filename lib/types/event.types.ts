export interface Event {
  id: string
  workspaceId: string
  name: string
  description?: string
  date: string
  time: string
  location: string
  flyerUrl?: string
  createdAt: string
  updatedAt: string
}

export interface CreateEventRequest {
  name: string
  description?: string
  date: string
  time: string
  location: string
  flyer?: File
}

export interface CreateEventResponse {
  data: Event
}

export interface EventsResponse {
  data: Event[]
}

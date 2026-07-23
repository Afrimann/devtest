export interface Event {
  id: string
  workspaceId: string
  name: string
  description?: string | null
  date: string
  time: string
  latitude: number
  longitude: number
  imageKey: string
  imageUrl: string
  createdByUserId: string
  createdAt: string
  updatedAt: string
}

export interface CreateEventRequest {
  name: string
  description?: string
  date: string
  time: string
  latitude: number
  longitude: number
  image: File
}

export type UpdateEventRequest = Partial<CreateEventRequest>

export interface CreateEventResponse {
  data: Event
}

export interface EventResponse {
  data: Event
}

export interface EventsResponse {
  data: Event[]
}

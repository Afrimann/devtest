export interface Event {
  id: string
  workspaceId: string
  name: string
  description?: string
  date: string
  time: string
  location: string
  flyerUrl?: string
  missionaryIds?: string[]
  qrCodeUrl?: string
  qrToken?: string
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
  missionaryIds?: string[]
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

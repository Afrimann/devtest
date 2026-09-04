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
  /** Public “I’m coming” RSVP count from GET event. */
  subscriptionCount?: number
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

/** Public event page payload — no internal creator fields required. */
export interface PublicEvent {
  id: string
  workspaceId: string
  name: string
  description?: string | null
  date: string
  time: string
  latitude: number
  longitude: number
  imageUrl?: string | null
  workspaceName?: string | null
  /** Total “I’m coming” RSVPs for this event. */
  subscriberCount?: number
  /** Alias used on authenticated GET event payloads. */
  subscriptionCount?: number
}

export interface PublicEventResponse {
  data: PublicEvent
}

export interface SubscribePublicEventRequest {
  /** Client-persisted anonymous UUID (localStorage). Not IP or geolocation. */
  subscriberKey: string
}

export interface SubscribePublicEventResponse {
  data: {
    eventId: string
    subscriberKey: string
    subscriberCount: number
  }
}

/** GET /api/public/events/:eventId/subscriptions/:subscriberKey */
export interface PublicEventSubscriptionStatus {
  /** Explicit flag when the API sends one; otherwise a 200 means subscribed. */
  subscribed?: boolean
  eventId?: string
  subscriberKey?: string
}

export interface PublicEventSubscriptionStatusResponse {
  data: PublicEventSubscriptionStatus
}

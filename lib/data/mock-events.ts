import type { CreateEventRequest, Event } from '@/lib/types/event.types'

/**
 * TEMPORARY: the backend has no /api/workspaces/:id/events endpoints yet.
 * useEvents()/useCreateEvent() fall back to this in-memory store so the
 * feature can be demoed and tested locally. Delete this file and the
 * fallback branches in lib/hooks/useEvents.ts once the real endpoints ship.
 */
let mockEvents: Event[] = [
  {
    id: 'mock-ev-1',
    workspaceId: 'mock',
    name: 'Sunday Celebration Service',
    description: 'A morning of worship, the Word, and warm fellowship. All are welcome.',
    date: nextWeekday(0),
    time: '10:00',
    location: 'Main Auditorium, 12 Church Road',
    flyerUrl: '/devotional_evangelism.webp',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mock-ev-2',
    workspaceId: 'mock',
    name: 'Midweek Bible Study',
    description: 'Deep dive into the book of Romans.',
    date: nextWeekday(3),
    time: '18:30',
    location: 'Fellowship Hall',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function nextWeekday(dayOfWeek: number): string {
  const d = new Date()
  d.setDate(d.getDate() + ((dayOfWeek + 7 - d.getDay()) % 7 || 7))
  return d.toISOString().slice(0, 10)
}

export function getMockEvents(): Event[] {
  return mockEvents
}

export function addMockEvent(workspaceId: string, payload: CreateEventRequest): Event {
  const event: Event = {
    id: `mock-ev-${Date.now()}`,
    workspaceId,
    name: payload.name,
    description: payload.description,
    date: payload.date,
    time: payload.time,
    location: payload.location,
    flyerUrl: payload.flyer ? URL.createObjectURL(payload.flyer) : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockEvents = [event, ...mockEvents]
  return event
}

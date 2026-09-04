/** Browser-scoped anonymous id for public event RSVPs (not an auth identity). */
const SUBSCRIBER_KEY = 'harvesttrack-event-subscriber-id'

function rsvpStatusKey(eventId: string) {
  return `harvesttrack-event-rsvp:${eventId}`
}

export function getOrCreateEventSubscriberId(): string {
  if (typeof window === 'undefined') return ''
  try {
    const existing = localStorage.getItem(SUBSCRIBER_KEY)
    if (existing) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(SUBSCRIBER_KEY, id)
    return id
  } catch {
    // Private mode / blocked storage — ephemeral id for this session only.
    return crypto.randomUUID()
  }
}

export function readLocalRsvp(eventId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(rsvpStatusKey(eventId)) === '1'
  } catch {
    return false
  }
}

export function writeLocalRsvp(eventId: string, going: boolean) {
  if (typeof window === 'undefined') return
  try {
    if (going) localStorage.setItem(rsvpStatusKey(eventId), '1')
    else localStorage.removeItem(rsvpStatusKey(eventId))
  } catch {
    // ignore
  }
}

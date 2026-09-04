// Builds a wa.me deep link with a pre-filled message — opens the app on mobile, falls back to WhatsApp Web on desktop automatically.

export interface WhatsAppLinkParams {
  phone: string
  contactName: string
  churchName?: string
  missionaryName?: string
  /** Override the default template. Supports {name}, {church_name}, {missionary_name}. */
  templateText?: string
}

const DEFAULT_TEMPLATE =
  'Hi {name}, this is {missionary_name} from {church_name}, just following up with you.'

function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  // Local Nigerian format starts with 0 (e.g. 0812 345 6789) → strip leading 0, prepend 234
  if (digits.startsWith('0')) return '234' + digits.slice(1)
  return digits
}

export function buildWhatsAppLink({
  phone,
  contactName,
  churchName = 'our church',
  missionaryName = '',
  templateText = DEFAULT_TEMPLATE,
}: WhatsAppLinkParams): string {
  const cleanPhone = sanitizePhone(phone)

  const message = templateText
    .replace(/{name}/g, contactName)
    .replace(/{church_name}/g, churchName)
    .replace(/{missionary_name}/g, missionaryName)
    .trim()

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

export interface EventInviteLinkParams {
  phone: string
  contactName: string
  evangelistName: string
  churchName: string
  eventName: string
  date: string
  time: string
  location: string
  /** Absolute URL to the public event page (`/events/:id`). */
  eventLink: string
  /** Override the default template. Supports [Contact Name], [Evangelist Name], [Church Name], [Event Name], [Date], [Time], [Location], [Event Link]. */
  templateText?: string
}

export const EVENT_INVITE_TEMPLATE_MAX_LENGTH = 280

export const DEFAULT_EVENT_INVITE_TEMPLATE =
  "Hi [Contact Name], this is [Evangelist Name] from [Church Name]. Join us for [Event Name] on [Date] at [Time] at [Location]. We'd love to have you with us!\n\nView event: [Event Link]"

export function buildPublicEventUrl(eventId: string, origin?: string): string {
  const base =
    origin ??
    (typeof window !== 'undefined' ? window.location.origin : '')
  return `${base.replace(/\/$/, '')}/events/${eventId}`
}

export function renderEventInviteMessage({
  contactName,
  evangelistName,
  churchName,
  eventName,
  date,
  time,
  location,
  eventLink,
  templateText = DEFAULT_EVENT_INVITE_TEMPLATE,
}: Omit<EventInviteLinkParams, 'phone'>): string {
  return templateText
    .replace(/\[Contact Name\]/g, contactName)
    .replace(/\[Evangelist Name\]/g, evangelistName)
    .replace(/\[Church Name\]/g, churchName)
    .replace(/\[Event Name\]/g, eventName)
    .replace(/\[Date\]/g, date)
    .replace(/\[Time\]/g, time)
    .replace(/\[Location\]/g, location)
    .replace(/\[Event Link\]/g, eventLink)
    .trim()
}

export function buildEventInviteLink(params: EventInviteLinkParams): string {
  const cleanPhone = sanitizePhone(params.phone)
  const message = renderEventInviteMessage(params)
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

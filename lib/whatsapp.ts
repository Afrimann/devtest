/**
 * Builds a wa.me deep link that opens WhatsApp with a pre-filled message.
 * On mobile: opens the WhatsApp app directly.
 * On desktop: falls back to WhatsApp Web automatically — nothing extra to build.
 */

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
  /** Override the default template. Supports [Contact Name], [Evangelist Name], [Church Name], [Event Name], [Date], [Time], [Location]. */
  templateText?: string
}

export const EVENT_INVITE_TEMPLATE_MAX_LENGTH = 200

export const DEFAULT_EVENT_INVITE_TEMPLATE =
  "Hi [Contact Name], this is [Evangelist Name] from [Church Name]. Join us for [Event Name] on [Date] at [Time] at [Location]. We'd love to have you with us!"

export function renderEventInviteMessage({
  contactName,
  evangelistName,
  churchName,
  eventName,
  date,
  time,
  location,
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
    .trim()
}

export function buildEventInviteLink(params: EventInviteLinkParams): string {
  const cleanPhone = sanitizePhone(params.phone)
  const message = renderEventInviteMessage(params)
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

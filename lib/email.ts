/**
 * Builds a mailto: link that opens the user's mail client with a pre-filled,
 * Bcc'd message to every selected contact at once. Bcc means the message
 * can't be personalized per recipient — there is no [Contact Name] placeholder.
 */

export interface EventInviteEmailParams {
  evangelistName: string
  churchName: string
  eventName: string
  date: string
  time: string
  location: string
  /** Override the default template. Supports [Evangelist Name], [Church Name], [Event Name], [Date], [Time], [Location]. */
  templateText?: string
}

export const EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH = 400

export const DEFAULT_EVENT_INVITE_EMAIL_TEMPLATE =
  "Hi there, this is [Evangelist Name] from [Church Name]. Join us for [Event Name] on [Date] at [Time] at [Location]. We'd love to have you with us!"

export function renderEventInviteEmailMessage({
  evangelistName,
  churchName,
  eventName,
  date,
  time,
  location,
  templateText = DEFAULT_EVENT_INVITE_EMAIL_TEMPLATE,
}: EventInviteEmailParams): string {
  return templateText
    .replace(/\[Evangelist Name\]/g, evangelistName)
    .replace(/\[Church Name\]/g, churchName)
    .replace(/\[Event Name\]/g, eventName)
    .replace(/\[Date\]/g, date)
    .replace(/\[Time\]/g, time)
    .replace(/\[Location\]/g, location)
    .trim()
}

export interface EventInviteEmailLinkParams extends EventInviteEmailParams {
  emails: string[]
  subject: string
}

export function buildEventInviteEmailLink({ emails, subject, ...renderParams }: EventInviteEmailLinkParams): string {
  const body = renderEventInviteEmailMessage(renderParams)
  const bcc = encodeURIComponent(emails.join(','))
  return `mailto:?bcc=${bcc}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

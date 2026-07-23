// Backend may send a plain date ("2026-07-26") or a full ISO datetime
// ("2026-07-26T00:00:00.000Z") — always parse as local midnight on the
// date portion so the calendar date shown never shifts with timezone.
export function parseEventDate(isoDate: string): Date {
  const datePart = isoDate.split('T')[0]
  return new Date(`${datePart}T00:00:00`)
}

// For binding into an <input type="date">, which requires a bare "YYYY-MM-DD".
export function toDateInputValue(isoDate: string): string {
  return isoDate.split('T')[0]
}

export function formatEventDate(isoDate: string): string {
  const date = parseEventDate(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export function formatEventDateShort(isoDate: string): string {
  const date = parseEventDate(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatEventTime(time: string): string {
  const [hoursStr, minutesStr] = time.split(':')
  const hours = Number(hoursStr)
  const minutes = Number(minutesStr)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHours}:${minutesStr.padStart(2, '0')} ${period}`
}

export function getEventStatus(event: { date: string }): 'today' | 'upcoming' | 'past' {
  const eventDate = parseEventDate(event.date)
  if (Number.isNaN(eventDate.getTime())) return 'upcoming'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const eventDay = new Date(eventDate)
  eventDay.setHours(0, 0, 0, 0)
  if (eventDay.getTime() === today.getTime()) return 'today'
  return eventDay.getTime() > today.getTime() ? 'upcoming' : 'past'
}

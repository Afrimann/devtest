export function formatEventDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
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
  const eventDate = new Date(`${event.date}T00:00:00`)
  if (Number.isNaN(eventDate.getTime())) return 'upcoming'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const eventDay = new Date(eventDate)
  eventDay.setHours(0, 0, 0, 0)
  if (eventDay.getTime() === today.getTime()) return 'today'
  return eventDay.getTime() > today.getTime() ? 'upcoming' : 'past'
}

'use client'

import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { isPastDateTime } from './event-format'

interface EventDateTimeFieldsProps {
  date: string
  time: string
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  /**
   * The event's date/time as it was when this dialog opened. Without these,
   * any value counts as "changed" — correct for creating a new event. For
   * editing, pass the original so an already-past event isn't blocked from
   * having its other fields (description, flyer) edited just because its
   * own unmodified date/time predates now.
   */
  originalDate?: string
  originalTime?: string
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function dateString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function timeString(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EventDateTimeFields({
  date,
  time,
  onDateChange,
  onTimeChange,
  originalDate = '',
  originalTime = '',
}: EventDateTimeFieldsProps) {
  // Refreshed once a minute so the floor doesn't go stale on a dialog left
  // open a while.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60 * 1000)
    return () => clearInterval(id)
  }, [])

  const today = dateString(now)
  const isToday = date === today

  // `min` grays out past dates in the native calendar reliably, but a time
  // input's `min` isn't consistently enforced by the picker UI across
  // browsers. Correcting on blur alone isn't reliable either — pressing
  // Enter to submit, or certain native picker interactions, don't
  // necessarily fire a blur before the form's onSubmit runs. So this
  // corrects on every change instead: a plain time input (unlike the task
  // form's combined datetime-local widget) fires `change` once per
  // complete, already-valid value rather than mid-edit, so clamping
  // immediately doesn't fight the picker the way it would there.
  function correctIfPast(candidateDate: string, candidateTime: string) {
    const changed = candidateDate !== originalDate || candidateTime !== originalTime
    if (!changed || !isPastDateTime(candidateDate, candidateTime)) return
    const liveNow = new Date()
    onDateChange(dateString(liveNow))
    onTimeChange(timeString(liveNow))
  }

  function handleDateChange(nextDate: string) {
    onDateChange(nextDate)
    correctIfPast(nextDate, time)
  }

  function handleTimeChange(nextTime: string) {
    onTimeChange(nextTime)
    correctIfPast(date, nextTime)
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Date <span className="text-destructive">*</span>
        </label>
        <Input
          type="date"
          min={today}
          value={date}
          onChange={(e) => handleDateChange(e.target.value)}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Time <span className="text-destructive">*</span>
        </label>
        <Input
          type="time"
          min={isToday ? timeString(now) : undefined}
          value={time}
          onChange={(e) => handleTimeChange(e.target.value)}
          required
        />
      </div>
    </div>
  )
}

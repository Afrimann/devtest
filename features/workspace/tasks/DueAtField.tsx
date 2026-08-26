'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { toDatetimeLocalValue } from './task-format'

interface DueAtFieldProps {
  value: string
  onChange: (value: string) => void
}

/** Default follow-up hour — start of the working day rather than midnight. */
const DEFAULT_HOUR = 9

/**
 * "Today" at the default hour, unless that hour has already passed — then a
 * few minutes from now instead, so the preset never lands on a value the
 * `min` floor below would immediately reject.
 */
export function todayPresetValue(now: Date): string {
  const atDefaultHour = new Date(now)
  atDefaultHour.setHours(DEFAULT_HOUR, 0, 0, 0)
  const target = atDefaultHour.getTime() > now.getTime() ? atDefaultHour : new Date(now.getTime() + 5 * 60 * 1000)
  return toDatetimeLocalValue(target.toISOString())
}

export function futurePresetValue(now: Date, daysFromNow: number): string {
  const date = new Date(now)
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(DEFAULT_HOUR, 0, 0, 0)
  return toDatetimeLocalValue(date.toISOString())
}

export default function DueAtField({ value, onChange }: DueAtFieldProps) {
  // Refreshed once a minute — enough resolution for a due-date floor without
  // re-rendering on every tick, and keeps `min` from going stale if the form
  // is left open across midnight or past whatever moment it last computed.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60 * 1000)
    return () => clearInterval(id)
  }, [])

  const min = toDatetimeLocalValue(now.toISOString())
  const presets = [
    { label: 'Today', value: todayPresetValue(now) },
    { label: 'Tomorrow', value: futurePresetValue(now, 1) },
    { label: 'In a week', value: futurePresetValue(now, 7) },
  ]

  // `min` only constrains the calendar portion of the native widget in most
  // browsers — the time spinner can still be freely scrolled to an hour
  // earlier than now even when today's date is selected, and rejecting that
  // only via HTML5 validity does nothing here since the form's submit
  // handler calls preventDefault() and never triggers native validation.
  // Correcting on blur (rather than every keystroke) avoids fighting the
  // widget's own internal state while it's still being scrolled.
  function handleBlur() {
    if (!value) return
    const picked = new Date(value)
    if (!Number.isNaN(picked.getTime()) && picked.getTime() < Date.now()) {
      onChange(toDatetimeLocalValue(new Date().toISOString()))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="datetime-local"
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        {presets.map((preset) => {
          const isActive = value === preset.value
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.value)}
              className={`rounded-lg border px-2.5 py-1 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary bg-surface-active text-primary'
                  : 'border-border bg-surface text-muted-foreground hover:bg-surface-hover'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-subtle transition-colors hover:text-body"
          >
            <X size={13} />
            Clear
          </button>
        )}
      </div>
    </div>
  )
}

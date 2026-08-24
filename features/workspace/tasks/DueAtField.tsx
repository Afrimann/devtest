'use client'

import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { toDatetimeLocalValue } from './task-format'

interface DueAtFieldProps {
  value: string
  onChange: (value: string) => void
}

/** Default follow-up hour — start of the working day rather than midnight. */
const DEFAULT_HOUR = 9

function presetValue(daysFromNow: number): string {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(DEFAULT_HOUR, 0, 0, 0)
  return toDatetimeLocalValue(date.toISOString())
}

const PRESETS: { label: string; days: number }[] = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: 'In a week', days: 7 },
]

export default function DueAtField({ value, onChange }: DueAtFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Input type="datetime-local" value={value} onChange={(e) => onChange(e.target.value)} />
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((preset) => {
          const presetted = presetValue(preset.days)
          const isActive = value === presetted
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(presetted)}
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

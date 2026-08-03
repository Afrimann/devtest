'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useEvents } from '@/lib/hooks/useEvents'

const NONE = '__none__'

interface EventSelectProps {
  value?: string
  onChange: (eventId: string | undefined) => void
  label?: string
}

export default function EventSelect({ value, onChange, label = 'Event' }: EventSelectProps) {
  const { data } = useEvents()
  const events = data?.data ?? []

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {label} <span className="font-normal normal-case text-subtle">(optional)</span>
      </label>
      <Select value={value ?? NONE} onValueChange={(v) => onChange(v === NONE ? undefined : v)}>
        <SelectTrigger><SelectValue placeholder="No event" /></SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>No event</SelectItem>
          {events.map((event) => (
            <SelectItem key={event.id} value={event.id}>{event.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

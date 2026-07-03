'use client'

import { Calendar, Clock, MapPin, Send } from 'lucide-react'
import type { Event } from '@/lib/types/event.types'
import { formatEventDate, formatEventTime } from './event-format'

interface EventCardProps {
  event: Event
  onInvite: (event: Event) => void
}

export default function EventCard({ event, onInvite }: EventCardProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-border-card bg-surface overflow-hidden">
      {event.flyerUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.flyerUrl} alt={`${event.name} flyer`} className="w-full h-36 object-cover" />
      )}
      <div className="flex flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold text-sm text-heading">{event.name}</h3>
          {event.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 text-sm text-body">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="shrink-0 text-subtle" />
            {formatEventDate(event.date)}
          </div>
          <div className="flex items-center gap-2">
            <Clock size={14} className="shrink-0 text-subtle" />
            {formatEventTime(event.time)}
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} className="shrink-0 text-subtle" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <button
          onClick={() => onInvite(event)}
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
        >
          <Send size={14} />
          Invite contacts
        </button>
      </div>
    </div>
  )
}

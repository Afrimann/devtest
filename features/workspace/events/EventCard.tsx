'use client'

import { useRouter, useParams } from 'next/navigation'
import { Calendar, Clock, MapPin, Send, Users, ArrowRight } from 'lucide-react'
import type { Event } from '@/lib/types/event.types'
import { useMembers } from '@/lib/hooks/useTeams'
import { formatEventDate, formatEventTime, getEventStatus } from './event-format'

interface EventCardProps {
  event: Event
  onInvite: (event: Event) => void
}

const STATUS_STYLES: Record<ReturnType<typeof getEventStatus>, { label: string; bg: string; fg: string }> = {
  today: { label: 'Today', bg: '#fef3c7', fg: '#92400e' },
  upcoming: { label: 'Upcoming', bg: 'var(--color-success-muted)', fg: 'var(--color-success-text)' },
  past: { label: 'Past', bg: 'var(--color-surface-hover)', fg: 'var(--color-muted)' },
}

export default function EventCard({ event, onInvite }: EventCardProps) {
  const router = useRouter()
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const { data } = useMembers(workspaceId)
  const members = data?.data ?? []
  const missionaries = (event.missionaryIds ?? [])
    .map((id) => members.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => !!m)

  const status = getEventStatus(event)
  const statusStyle = STATUS_STYLES[status]
  const dateObj = new Date(`${event.date}T00:00:00`)
  const day = Number.isNaN(dateObj.getTime()) ? '' : dateObj.getDate()
  const month = Number.isNaN(dateObj.getTime())
    ? ''
    : dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()

  function goToDetail() {
    router.push(`/${workspaceId}/events/${event.id}`)
  }

  return (
    <div
      onClick={goToDetail}
      className="group flex flex-col rounded-2xl border border-border-card bg-surface overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30"
    >
      {/* Header: flyer image or gradient placeholder, with status + date chip overlays */}
      <div className="relative h-36 w-full shrink-0 overflow-hidden">
        {event.flyerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.flyerUrl}
            alt={`${event.name} flyer`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #162a1e 0%, #1e3d29 40%, #2E9E52 100%)' }}
          >
            <Calendar size={36} className="text-white/25" />
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: event.flyerUrl ? 'linear-gradient(to top, rgba(0,0,0,0.45), transparent 55%)' : undefined }}
        />

        <span
          className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm"
          style={{ backgroundColor: statusStyle.bg, color: statusStyle.fg }}
        >
          {statusStyle.label}
        </span>

        {day !== '' && (
          <div
            className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white shadow-sm shrink-0"
            style={{ width: 44, height: 44 }}
          >
            <span className="font-bold leading-none text-heading" style={{ fontSize: 15 }}>{day}</span>
            <span className="font-semibold leading-none text-subtle" style={{ fontSize: 9, marginTop: 2 }}>{month}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4 flex-1">
        <div>
          <h3 className="font-bold text-heading" style={{ fontSize: 15 }}>{event.name}</h3>
          {event.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 text-sm text-body">
          <div className="flex items-center gap-2">
            <Clock size={13} className="shrink-0 text-subtle" />
            <span className="truncate">{formatEventDate(event.date)} &middot; {formatEventTime(event.time)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={13} className="shrink-0 text-subtle" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {missionaries.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {missionaries.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  title={m.username || m.email}
                  className="flex items-center justify-center rounded-full bg-success-muted text-success-text font-semibold shrink-0"
                  style={{ width: 22, height: 22, fontSize: 9, border: '2px solid var(--color-surface)' }}
                >
                  {(m.username || m.email).slice(0, 2).toUpperCase()}
                </div>
              ))}
            </div>
            <span className="flex items-center gap-1 text-xs text-subtle">
              <Users size={12} />
              {missionaries.length} present
            </span>
          </div>
        )}

        <div className="mt-auto pt-1 flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); goToDetail() }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-body border border-border bg-surface hover:bg-surface-hover transition-colors duration-150"
          >
            Details
            <ArrowRight size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onInvite(event) }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
          >
            <Send size={13} />
            Invite
          </button>
        </div>
      </div>
    </div>
  )
}

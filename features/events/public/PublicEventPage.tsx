'use client'

import dynamic from 'next/dynamic'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Calendar, Clock, ExternalLink, MapPin, Wheat } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { usePublicEvent } from '@/lib/hooks/useEvents'
import { useReverseGeocode } from '@/lib/hooks/useGeocoding'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatEventDate,
  formatEventTime,
  getEventStatus,
  isPastDateTime,
} from '@/features/workspace/events/event-format'
import EventRsvpInteraction from './EventRsvpInteraction'

// Leaflet touches `window` at import time — must never be server-rendered.
const EventLocationMap = dynamic(() => import('./EventLocationMap'), {
  ssr: false,
  loading: () => <div className="h-70 rounded-xl bg-surface-hover animate-pulse" />,
})

function mapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}

function PublicEventSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5 w-full max-w-2xl">
      <div className="rounded-2xl bg-white overflow-hidden border border-border-card">
        <div className="h-52 bg-surface-hover" />
        <div className="p-6 sm:p-8 flex flex-col gap-4">
          <div className="h-7 w-56 rounded-lg bg-surface-hover" />
          <div className="h-4 w-full max-w-md rounded-lg bg-surface-hover" />
          <div className="flex flex-col gap-3">
            <div className="h-4 w-40 rounded bg-surface-hover" />
            <div className="h-4 w-28 rounded bg-surface-hover" />
            <div className="h-4 w-52 rounded bg-surface-hover" />
          </div>
          <div className="h-40 w-full rounded-xl bg-surface-hover" />
        </div>
      </div>
      <div className="rounded-2xl bg-white border border-border-card p-5 sm:p-6 flex flex-col gap-4">
        <div className="h-4 w-24 rounded bg-surface-hover" />
        <div className="h-70 rounded-xl bg-surface-hover" />
      </div>
    </div>
  )
}

export default function PublicEventPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const { data, isLoading, isError, error } = usePublicEvent(eventId)
  const event = data?.data
  const { data: locationLabel } = useReverseGeocode(event?.latitude, event?.longitude)
  const eventExpired = event ? isPastDateTime(event.date, event.time) : false

  return (
    <div className="min-h-svh bg-surface-muted">
      <header className="border-b border-border-card bg-white">
        <div className="mx-auto max-w-2xl px-4 py-4 flex items-center gap-2.5">
          <Logo size={26} />
          <span className="text-lg font-semibold text-heading">HarvestTrack</span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10 flex flex-col items-center">
        {isLoading && <PublicEventSkeleton />}

        {isError && (
          <div className="w-full rounded-2xl bg-white border border-border-card p-8 flex flex-col items-center gap-3 text-center">
            <ErrorState error={error} fallbackMessage="This event could not be found." className="w-full" />
            <p className="text-sm text-muted-foreground">
              The link may be invalid or the event may have been removed.
            </p>
          </div>
        )}

        {event && (
          <motion.div
            className="w-full flex flex-col gap-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rounded-2xl bg-white overflow-hidden border border-border-card">
              {event.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.imageUrl}
                  alt={`${event.name} flyer`}
                  className="w-full h-52 sm:h-64 object-cover"
                />
              ) : (
                <div
                  className="w-full h-40 sm:h-48 flex items-center justify-center"
                  style={{
                    background:
                      'linear-gradient(135deg, #162a1e 0%, #1e3d29 40%, var(--color-primary-bright) 100%)',
                  }}
                >
                  <Wheat size={40} className="text-white/80" />
                </div>
              )}

              <div className="p-6 sm:p-8 flex flex-col gap-4">
                {event.workspaceName && (
                  <p className="text-sm font-semibold uppercase tracking-wide text-subtle">
                    {event.workspaceName}
                  </p>
                )}
                <div>
                  <h1 className="font-bold text-heading text-xl sm:text-2xl">{event.name}</h1>
                  {event.description && (
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed whitespace-pre-wrap">
                      {event.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 text-sm text-body pt-1">
                  <div className="flex items-center gap-2.5">
                    <Calendar size={16} className="text-subtle shrink-0" />
                    <span className="font-medium text-heading">{formatEventDate(event.date)}</span>
                    {getEventStatus(event) === 'today' && (
                      <span className="rounded-full px-2 py-0.5 text-sm font-semibold bg-warning-muted text-warning-text">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock size={16} className="text-subtle shrink-0" />
                    <span className="font-medium text-heading">{formatEventTime(event.time)}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin size={16} className="text-subtle shrink-0 mt-0.5" />
                    <span className="font-medium text-heading">
                      {locationLabel ?? <Skeleton className="inline-block h-4 w-44" />}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {!eventExpired && (
              <EventRsvpInteraction
                eventId={event.id}
                subscriberCount={event.subscriptionCount ?? event.subscriberCount}
              />
            )}

            <div className="rounded-2xl bg-white border border-border-card p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold uppercase tracking-widest text-subtle">Location</p>
                <a
                  href={mapsDirectionsUrl(event.latitude, event.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-bright hover:underline"
                >
                  Get directions
                  <ExternalLink size={13} />
                </a>
              </div>
              <EventLocationMap latitude={event.latitude} longitude={event.longitude} />
            </div>
          </motion.div>
        )}
      </main>
    </div>
  )
}

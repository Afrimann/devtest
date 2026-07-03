'use client'

import { useState } from 'react'
import { Plus, Calendar } from 'lucide-react'
import { useEvents } from '@/lib/hooks/useEvents'
import type { Event } from '@/lib/types/event.types'
import EventCard from './EventCard'
import NewEventModal from './NewEventModal'
import EventsPageSkeleton from './EventsPageSkeleton'
import InviteContactsModal from './invite/InviteContactsModal'

export default function EventsPage() {
  const { data, isLoading } = useEvents()
  const [createOpen, setCreateOpen] = useState(false)
  const [inviteEvent, setInviteEvent] = useState<Event | null>(null)
  const events = data?.data ?? []

  if (isLoading) return <EventsPageSkeleton />

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <div className="p-4 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-bold text-lg text-heading">Events</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Schedule gatherings and invite contacts over WhatsApp.
            </p>
          </div>
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 shrink-0"
          >
            <Plus size={15} strokeWidth={2.5} />
            New event
          </button>
        </div>

        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-card py-16 text-center">
            <Calendar size={28} className="text-subtle" />
            <p className="text-sm text-muted-foreground">No events yet. Create one to start inviting contacts.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onInvite={setInviteEvent} />
            ))}
          </div>
        )}
      </div>

      <NewEventModal open={createOpen} onOpenChange={setCreateOpen} />
      <InviteContactsModal event={inviteEvent} onClose={() => setInviteEvent(null)} />
    </div>
  )
}

'use client'

import { useMemo, useState } from 'react'
import { Plus, CalendarPlus } from 'lucide-react'
import { useEvents } from '@/lib/hooks/useEvents'
import { useContacts } from '@/lib/hooks/useContacts'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useUserStore } from '@/lib/stores/user.store'
import { canActOnEvent } from '@/lib/utils/event-permissions'
import { ErrorState } from '@/components/ui/error-state'
import type { Event } from '@/lib/types/event.types'
import EventCard from './EventCard'
import NewEventModal from './NewEventModal'
import EventsPageSkeleton from './EventsPageSkeleton'
import EventsStats from './EventsStats'
import InviteContactsModal from './invite/InviteContactsModal'
import { getEventStatus } from './event-format'

function sortEvents(events: Event[]): Event[] {
  const upcoming = events
    .filter((e) => getEventStatus(e) !== 'past')
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const past = events
    .filter((e) => getEventStatus(e) === 'past')
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
  return [...upcoming, ...past]
}

export default function EventsPage() {
  const { data, isLoading, isError, error } = useEvents()
  const { data: contactsData } = useContacts()
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const currentUserId = useUserStore((s) => s.user?.id)
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const canCreate = canActOnEvent(
    undefined,
    { isOwner, currentUserId, permissions: currentMember?.permissions ?? [] },
    'create',
  )
  const [createOpen, setCreateOpen] = useState(false)
  const [inviteEvent, setInviteEvent] = useState<Event | null>(null)
  const events = useMemo(() => data?.data ?? [], [data])
  const contacts = useMemo(() => contactsData?.data ?? [], [contactsData])

  const sortedEvents = useMemo(() => sortEvents(events), [events])

  const stats = useMemo(() => {
    const upcomingCount = events.filter((e) => getEventStatus(e) !== 'past').length
    const contactsCaptured = contacts.filter((c) => !!c.eventId).length
    return [
      { label: 'Total events', value: events.length },
      { label: 'Upcoming', value: upcomingCount, color: 'var(--color-success-text)' },
      { label: 'Contacts captured', value: contactsCaptured },
    ]
  }, [events, contacts])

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
          {canCreate && (
            <button
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 shrink-0"
            >
              <Plus size={15} strokeWidth={2.5} />
              New event
            </button>
          )}
        </div>

        {events.length > 0 && <EventsStats stats={stats} />}

        {isError ? (
          <ErrorState error={error} fallbackMessage="Could not load events. Please refresh and try again." />
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-white py-20 text-center">
            <div
              className="flex items-center justify-center rounded-2xl"
              style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
            >
              <CalendarPlus size={26} className="text-success-text" />
            </div>
            <div>
              <p className="text-sm font-semibold text-heading">No events yet</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                Create your first crusade, service, or outreach to start inviting contacts.
              </p>
            </div>
            {canCreate && (
              <button
                onClick={() => setCreateOpen(true)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
              >
                <Plus size={15} strokeWidth={2.5} />
                Create event
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedEvents.map((event) => (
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

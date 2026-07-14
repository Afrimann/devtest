'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, MapPin, Pencil, Trash2, Send, QrCode, Users } from 'lucide-react'
import { useEvent, useDeleteEvent } from '@/lib/hooks/useEvents'
import { useMembers, useCurrentMember } from '@/lib/hooks/useTeams'
import { canActOnEvent } from '@/lib/utils/event-permissions'
import { formatEventDate, formatEventTime } from './event-format'
import EventEditModal from './EventEditModal'
import EventQrModal from './EventQrModal'
import EventReport from './EventReport'
import InviteContactsModal from './invite/InviteContactsModal'
import type { Event } from '@/lib/types/event.types'

function EventSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      <div className="h-8 w-32 rounded-lg bg-gray-100" />
      <div className="rounded-2xl bg-white p-6 sm:p-8 h-48" style={{ border: '1px solid #f0f0f0' }} />
      <div className="rounded-2xl bg-white p-6 h-64" style={{ border: '1px solid #f0f0f0' }} />
    </div>
  )
}

export default function EventDetailPage() {
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>()
  const router = useRouter()
  const { data, isLoading, isError } = useEvent(id, workspaceId)
  const deleteEvent = useDeleteEvent()
  const { data: membersData } = useMembers(workspaceId)
  const members = membersData?.data ?? []
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const permissions = currentMember?.permissions ?? []
  const canUpdate = canActOnEvent({ isOwner, permissions }, 'update')
  const canDelete = canActOnEvent({ isOwner, permissions }, 'delete')

  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [invitingEvent, setInvitingEvent] = useState<Event | null>(null)
  const [qrEvent, setQrEvent] = useState<Event | null>(null)

  const event = data?.data
  const missionaries = (event?.missionaryIds ?? [])
    .map((mid) => members.find((m) => m.id === mid))
    .filter((m): m is NonNullable<typeof m> => !!m)

  function handleDelete() {
    if (!event) return
    if (!confirm(`Delete ${event.name}? This cannot be undone.`)) return
    deleteEvent.mutate(event.id, {
      onSuccess: () => router.replace(`/${workspaceId}/events`),
    })
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <div className="p-4 sm:p-6 max-w-4xl mx-auto flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-heading transition-colors duration-150"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>

          {event && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQrEvent(event)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border border-border bg-surface hover:bg-surface-hover transition-colors duration-150"
              >
                <QrCode size={14} />
                QR code
              </button>
              <button
                onClick={() => setInvitingEvent(event)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
              >
                <Send size={14} />
                Invite contacts
              </button>
              {canUpdate && (
                <button
                  onClick={() => setEditingEvent(event)}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border border-border bg-surface hover:bg-surface-hover transition-colors duration-150"
                >
                  <Pencil size={14} />
                  Edit
                </button>
              )}
              {canDelete && (
                <button
                  onClick={handleDelete}
                  disabled={deleteEvent.isPending}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-destructive bg-destructive/5 border border-destructive/20 hover:bg-destructive/10 transition-colors duration-150 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  {deleteEvent.isPending ? 'Deleting…' : 'Delete'}
                </button>
              )}
            </div>
          )}
        </div>

        {isLoading && <EventSkeleton />}

        {isError && (
          <div className="bg-white rounded-2xl p-12 text-center" style={{ border: '1px solid #f0f0f0' }}>
            <p className="text-sm font-medium mb-1 text-destructive">Could not load event.</p>
            <button onClick={() => router.back()} className="text-sm underline text-subtle">
              Go back
            </button>
          </div>
        )}

        {event && (
          <motion.div
            className="flex flex-col gap-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rounded-2xl bg-white overflow-hidden" style={{ border: '1px solid #f0f0f0' }}>
              {event.flyerUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.flyerUrl} alt={`${event.name} flyer`} className="w-full h-48 object-cover" />
              )}
              <div className="p-6 sm:p-8 flex flex-col gap-4">
                <div>
                  <h1 className="font-bold text-heading text-xl sm:text-2xl">{event.name}</h1>
                  {event.description && <p className="text-sm text-muted-foreground mt-1">{event.description}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-sm text-body">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-subtle" />
                    {formatEventDate(event.date)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-subtle" />
                    {formatEventTime(event.time)}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-subtle" />
                    {event.location}
                  </div>
                </div>

                {missionaries.length > 0 && (
                  <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-subtle flex items-center gap-1.5">
                      <Users size={12} /> Missionaries present
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {missionaries.map((m) => (
                        <span key={m.id} className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-body">
                          {m.username || m.email}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <EventReport event={event} />
          </motion.div>
        )}
      </div>

      <EventEditModal event={editingEvent} onClose={() => setEditingEvent(null)} />
      <EventQrModal event={qrEvent} onClose={() => setQrEvent(null)} />
      <InviteContactsModal event={invitingEvent} onClose={() => setInvitingEvent(null)} />
    </div>
  )
}

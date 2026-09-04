'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, MapPin, Pencil, Trash2, Send } from 'lucide-react'
import { useEvent, useDeleteEvent } from '@/lib/hooks/useEvents'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useReverseGeocode } from '@/lib/hooks/useGeocoding'
import { useUserStore } from '@/lib/stores/user.store'
import { canActOnEvent } from '@/lib/utils/event-permissions'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useEntityPageTitle } from '@/features/workspace/PageHeaderContext'
import { formatEventDate, formatEventTime, getEventStatus } from './event-format'
import EventContactsSection from './EventContactsSection'
import EventEditModal from './EventEditModal'
import EventReport from './EventReport'
import InviteContactsModal from './invite/InviteContactsModal'
import type { Event } from '@/lib/types/event.types'

function EventSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      {/* Hero card skeleton */}
      <div className="rounded-2xl bg-white overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
        <div className="h-48 bg-surface-hover" />
        <div className="p-6 sm:p-8 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-7 w-56 rounded-lg bg-surface-hover" />
            <div className="h-4 w-80 rounded-lg bg-surface-hover" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
            <div className="h-4 w-32 rounded bg-surface-hover" />
            <div className="h-4 w-24 rounded bg-surface-hover" />
            <div className="h-4 w-44 rounded bg-surface-hover" />
          </div>
        </div>
      </div>

      {/* Report skeleton */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 flex flex-col gap-5" style={{ border: '1px solid var(--color-border-card)' }}>
        <div className="h-3 w-16 rounded bg-surface-hover" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-muted p-4 h-16" />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded bg-muted h-45" />
          <div className="rounded bg-muted h-45" />
        </div>
      </div>
    </div>
  )
}

export default function EventDetailPage() {
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>()
  const router = useRouter()
  const { data, isLoading, isError, error } = useEvent(id, workspaceId)
  const deleteEvent = useDeleteEvent()
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const currentUserId = useUserStore((s) => s.user?.id)
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const permissions = currentMember?.permissions ?? []
  const event = data?.data
  // Surface the event's name as the page title (shell headers + browser
  // tab); the desktop breadcrumb shows a skeleton leaf while it loads.
  useEntityPageTitle(event?.name, isLoading)
  const { data: locationLabel } = useReverseGeocode(event?.latitude, event?.longitude)
  const canUpdate = canActOnEvent(event, { isOwner, currentUserId, permissions }, 'update')
  const canDelete = canActOnEvent(event, { isOwner, currentUserId, permissions }, 'delete')

  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [invitingEvent, setInvitingEvent] = useState<Event | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  function handleDelete() {
    if (!event) return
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
                  onClick={() => setShowDeleteConfirm(true)}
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
          <div className="flex flex-col items-center gap-3">
            <ErrorState error={error} fallbackMessage="Could not load this event." className="w-full" />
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
            <div className="rounded-2xl bg-white overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
              {event.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.imageUrl} alt={`${event.name} flyer`} className="w-full h-48 object-cover" />
              )}
              <div className="p-6 sm:p-8 flex flex-col gap-4">
                <div>
                  <h1 className="font-bold text-heading text-xl sm:text-2xl">{event.name}</h1>
                  {event.description && <p className="text-sm text-muted-foreground mt-1">{event.description}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-sm text-body">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-subtle" />
                    <span className="font-medium text-heading">{formatEventDate(event.date)}</span>
                    {getEventStatus(event) === 'today' && (
                      <span
                        className="rounded-full px-2 py-0.5 text-sm font-semibold"
                        style={{ backgroundColor: 'var(--color-warning-muted)', color: 'var(--color-warning-text)' }}
                      >
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-subtle" />
                    <span className="font-medium text-heading">{formatEventTime(event.time)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-subtle" />
                    {locationLabel ?? <Skeleton className="h-4 w-40" />}
                  </div>
                </div>
              </div>
            </div>

            <EventReport event={event} />
            <EventContactsSection event={event} />
          </motion.div>
        )}
      </div>

      <EventEditModal event={editingEvent} onClose={() => setEditingEvent(null)} />
      <InviteContactsModal event={invitingEvent} onClose={() => setInvitingEvent(null)} />

      {/* Delete confirmation — shadcn dialog, replacing the browser confirm() */}
      <Dialog open={showDeleteConfirm} onOpenChange={(v) => !v && setShowDeleteConfirm(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete event</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogDescription>
              Delete <strong>{event?.name ?? 'this event'}</strong>? This cannot be undone.
            </DialogDescription>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteEvent.isPending}
              onClick={() => {
                setShowDeleteConfirm(false)
                handleDelete()
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

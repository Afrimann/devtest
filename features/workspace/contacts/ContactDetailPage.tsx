'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  Pencil,
  Trash2,
  Globe,
  UserCog,
} from 'lucide-react'
import {
  useContact,
  useDeleteContact,
  useUpdateContactStatus,
  useAssignContacts,
  useContactActivities,
} from '@/lib/hooks/useContacts'
import { useUIStore } from '@/lib/stores/ui.store'
import { useCurrentMember, useMembers } from '@/lib/hooks/useTeams'
import { timeAgo, initials } from '@/lib/utils'
import { WhatsAppButton } from '@/components/ui/whatsapp-button'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import StatusBadge from '@/features/workspace/contacts/StatusBadge'
import AssignMemberMenu from '@/features/workspace/contacts/AssignMemberMenu'
import { useEntityPageTitle } from '@/features/workspace/PageHeaderContext'
import { canActOnContact } from '@/lib/utils/contact-permissions'
import { FILTER_STAGES } from '@/features/workspace/contacts/ContactsToolbar'
import { STATUS_TO_STAGE } from '@/lib/types/contact.types'
import type { ContactStage, ContactStatus, ContactUserBrief } from '@/lib/types/contact.types'

const STAGES = FILTER_STAGES.filter((s): s is ContactStage => s !== 'All')

function stageLabel(status: ContactStatus | null | undefined): string {
  if (status == null) return '—'
  return STATUS_TO_STAGE[status] ?? `Status ${status}`
}

function changedByLabel(user: ContactUserBrief | undefined | null): string {
  if (!user) return 'Unknown'
  return user.username || user.email
}

function ContactSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      <div className="h-8 w-32 rounded-lg bg-surface-hover" />
      <div className="rounded-2xl bg-white p-6 sm:p-8" style={{ border: '1px solid var(--color-border-card)' }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-surface-hover shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <div className="h-6 sm:h-7 w-40 sm:w-48 rounded-lg bg-surface-hover" />
            <div className="h-4 w-28 sm:w-32 rounded-lg bg-surface-hover" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white p-6 h-40" style={{ border: '1px solid var(--color-border-card)' }} />
        <div className="rounded-2xl bg-white p-6 h-40" style={{ border: '1px solid var(--color-border-card)' }} />
      </div>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value?: string | null
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="flex items-center justify-center rounded-lg shrink-0 mt-0.5"
        style={{ width: 32, height: 32, backgroundColor: 'var(--color-surface-hover)' }}
      >
        <span style={{ color: 'var(--color-muted)' }}>{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium uppercase tracking-wide mb-0.5" style={{ color: 'var(--color-subtle)' }}>
          {label}
        </p>
        <p
          className="text-sm font-medium truncate"
          style={{ color: value ? 'var(--color-heading)' : 'var(--color-subtle)' }}
        >
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

export default function ContactDetailPage() {
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>()
  const router = useRouter()
  const { data, isLoading, isError } = useContact(id, workspaceId)
  const deleteContact = useDeleteContact(workspaceId)
  const updateContactStatus = useUpdateContactStatus()
  const assignContacts = useAssignContacts()
  const { data: membersData } = useMembers(workspaceId)
  const members = membersData?.data ?? []
  const {
    activities,
    isLoading: activitiesLoading,
    hasNextPage: hasNextActivityPage,
    fetchNextPage: fetchNextActivityPage,
    isFetchingNextPage: isFetchingNextActivityPage,
  } = useContactActivities(workspaceId, id)
  const openEditContact = useUIStore((state) => state.openEditContact)
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const basedCanUpdate = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_UPDATE'))
  const basedCanDelete = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_DELETE'))

  const contact = data?.data
  // Surface the contact's name as the page title (shell headers + browser
  // tab); the desktop breadcrumb shows a skeleton leaf while it loads.
  useEntityPageTitle(
    contact ? [contact.firstName, contact.lastName].filter(Boolean).join(' ') : undefined,
    isLoading,
  )
  const actionable = contact ? canActOnContact(contact, { isOwner, currentMemberId: currentMember?.id }) : false
  const canUpdate = basedCanUpdate && actionable
  const canDelete = basedCanDelete && actionable
  // Only the assigned member, workspace owner, or a CONTACT_STATUS_OVERRIDE
  // holder may change lifecycle status — a narrower rule than canUpdate.
  const canChangeStatus = actionable || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_STATUS_OVERRIDE'))

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  // The stage picked in the Select isn't applied until a note is confirmed
  // in the dialog below — `contact.stage` (and so the Select's own value)
  // stays untouched until then, so cancelling just snaps back to it.
  const [pendingStage, setPendingStage] = useState<ContactStage | null>(null)
  const [statusNote, setStatusNote] = useState('')

  function handleDelete() {
    if (!contact) return
    deleteContact.mutate(contact.id, {
      onSuccess: () => router.replace(`/${workspaceId}/contacts`),
    })
  }

  function handleStageChange(stage: string) {
    setStatusNote('')
    setPendingStage(stage as ContactStage)
  }

  function handleConfirmStageChange() {
    if (!contact || !pendingStage || !statusNote.trim()) return
    updateContactStatus.mutate(
      { id: contact.id, stage: pendingStage, note: statusNote.trim() },
      {
        onSuccess: () => {
          setPendingStage(null)
          setStatusNote('')
        },
      },
    )
  }

  function handleAssign(memberId: string) {
    if (!contact) return
    assignContacts.mutate({ contactIds: [contact.id], assignedMemberId: memberId })
  }

  const displayName = contact
    ? [contact.firstName, contact.lastName].filter(Boolean).join(' ')
    : ''

  const abbr = contact ? initials(contact.firstName, contact.lastName) : ''

  const hasAddress = contact && (
    contact.address || contact.city || contact.state || contact.zip || contact.country
  )

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
    <div className="p-4 sm:p-6 max-w-4xl mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium transition-colors duration-150"
          style={{ color: 'var(--color-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-heading)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
        >
          <ArrowLeft size={16} />
          Back to contacts
        </button>

        {contact && (contact.phone || canUpdate || canDelete) && (
          <div className="flex items-center gap-2">
            {contact.phone && (
              <WhatsAppButton
                phone={contact.phone}
                contactName={displayName}
                variant="full"
              />
            )}
            {canUpdate && (
              <button
                onClick={() => openEditContact(contact)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border transition-colors duration-150"
                style={{ color: 'var(--color-body)', borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-muted)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface)')}
              >
                <Pencil size={14} />
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleteContact.isPending}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 text-destructive bg-destructive-muted border border-destructive-ring hover:bg-destructive-ring"
              >
                <Trash2 size={14} />
                {deleteContact.isPending ? 'Deleting…' : 'Delete'}
              </button>
            )}
          </div>
        )}
      </div>

      {isLoading && <ContactSkeleton />}

      {isError && (
        <div
          className="bg-white rounded-2xl p-12 text-center"
          style={{ border: '1px solid var(--color-border-card)' }}
        >
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-destructive)' }}>
            Could not load contact.
          </p>
          <button
            onClick={() => router.back()}
            className="text-sm underline"
            style={{ color: 'var(--color-subtle)' }}
          >
            Go back
          </button>
        </div>
      )}

      {contact && (
        <motion.div
          className="flex flex-col gap-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden"
            style={{ border: '1px solid var(--color-border-card)' }}
          >
            <div
              className="h-20 w-full"
              style={{
                background: 'linear-gradient(135deg, #162a1e 0%, #1e3d29 40%, var(--color-primary-bright) 100%)',
              }}
            />
            <div className="px-4 sm:px-8 pb-6 sm:pb-7">
              <div className="flex items-end justify-between" style={{ marginTop: -32 }}>
                <div
                  className="flex items-center justify-center rounded-2xl font-bold text-white shrink-0 text-2xl"
                  style={{
                    width: 72,
                    height: 72,
                    backgroundColor: 'var(--color-primary-bright)',
                    border: '4px solid var(--color-surface)',
                    boxShadow: '0 4px 12px rgba(46,158,82,0.25)',
                  }}
                >
                  {abbr}
                </div>
                <div className="flex items-center gap-2 mb-1">
                  {canChangeStatus ? (
                    <Select value={contact.stage ?? 'New Contact'} onValueChange={handleStageChange}>
                      <SelectTrigger className="h-8 w-auto bg-white text-sm font-semibold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STAGES.map((stage) => (
                          <SelectItem key={stage} value={stage}>
                            {stage}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <StatusBadge stage={contact.stage ?? 'New Contact'} />
                  )}
                </div>
              </div>

              <div className="mt-3">
                <h1 className="font-bold text-heading text-xl sm:text-2xl">
                  {displayName}
                </h1>
                {contact.email && (
                  <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
                    {contact.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div
              className="bg-white rounded-2xl p-6 flex flex-col gap-5"
              style={{ border: '1px solid var(--color-border-card)' }}
            >
              <p className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-subtle)' }}>
                Contact info
              </p>
              <InfoRow icon={<Mail size={15} />} label="Email" value={contact.email} />
              <InfoRow icon={<Phone size={15} />} label="Phone" value={contact.phone} />
              {canUpdate ? (
                <AssignMemberMenu
                  members={members}
                  currentAssigneeId={contact.assignedMemberId}
                  onAssign={handleAssign}
                  isAssigning={assignContacts.isPending}
                  align="start"
                  trigger={
                    <button
                      type="button"
                      className="flex items-start gap-3 text-left w-full rounded-lg -mx-1 px-1 py-0.5 transition-colors duration-150 hover:bg-surface-hover"
                    >
                      <div
                        className="flex items-center justify-center rounded-lg shrink-0 mt-0.5"
                        style={{ width: 32, height: 32, backgroundColor: 'var(--color-surface-hover)' }}
                      >
                        <UserCog size={15} style={{ color: 'var(--color-muted)' }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium uppercase tracking-wide mb-0.5" style={{ color: 'var(--color-subtle)' }}>
                          Assigned to
                        </p>
                        <p
                          className="text-sm font-medium truncate"
                          style={{ color: contact.evangelist ? 'var(--color-heading)' : 'var(--color-subtle)' }}
                        >
                          {contact.evangelist || 'Unassigned — tap to assign'}
                        </p>
                      </div>
                    </button>
                  }
                />
              ) : (
                <InfoRow icon={<UserCog size={15} />} label="Assigned to" value={contact.evangelist} />
              )}
              {contact.event ? (
                <Link href={`/${workspaceId}/events/${contact.event.id}`} className="flex items-start gap-3 group">
                  <div
                    className="flex items-center justify-center rounded-lg shrink-0 mt-0.5"
                    style={{ width: 32, height: 32, backgroundColor: 'var(--color-surface-hover)' }}
                  >
                    <Calendar size={15} style={{ color: 'var(--color-muted)' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium uppercase tracking-wide mb-0.5" style={{ color: 'var(--color-subtle)' }}>
                      Event
                    </p>
                    <p className="text-sm font-medium truncate group-hover:underline" style={{ color: 'var(--color-heading)' }}>
                      {contact.event.name}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--color-subtle)' }}>
                      {new Date(contact.event.date).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })} · {contact.event.time}
                    </p>
                  </div>
                </Link>
              ) : (
                <InfoRow icon={<Calendar size={15} />} label="Event" value={contact.eventName} />
              )}
            </div>

            <div
              className="bg-white rounded-2xl p-6 flex flex-col gap-5"
              style={{ border: '1px solid var(--color-border-card)' }}
            >
              <p className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-subtle)' }}>
                Address
              </p>
              {hasAddress ? (
                <>
                  <InfoRow icon={<MapPin size={15} />} label="Street" value={contact.address} />
                  <InfoRow
                    icon={<Building2 size={15} />}
                    label="City / State"
                    value={[contact.city, contact.state].filter(Boolean).join(', ') || undefined}
                  />
                  <InfoRow icon={<Globe size={15} />} label="Country" value={contact.country} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 py-6">
                  <MapPin size={28} className="text-border" />
                  <p className="text-sm mt-2" style={{ color: 'var(--color-subtle)' }}>
                    No address on file
                  </p>
                </div>
              )}
            </div>
          </div>

          <div
            className="bg-white rounded-2xl p-6 flex flex-col gap-4"
            style={{ border: '1px solid var(--color-border-card)' }}
          >
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-subtle)' }}>
              Status history
            </p>
            {(contact.statusHistory?.length ?? 0) === 0 ? (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                No status changes recorded yet.
              </p>
            ) : (
              <ol className="relative flex flex-col gap-4 border-l pl-4" style={{ borderColor: 'var(--color-border)' }}>
                {[...(contact.statusHistory ?? [])]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((entry) => (
                    <li key={entry.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          borderColor: 'var(--color-surface)',
                        }}
                      />
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-heading)' }}>
                        {entry.fromStatus != null
                          ? `${stageLabel(entry.fromStatus)} → ${stageLabel(entry.toStatus)}`
                          : stageLabel(entry.toStatus)}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--color-subtle)' }}>
                        {new Date(entry.createdAt).toLocaleString()} · {changedByLabel(entry.changedBy)}
                      </p>
                      {entry.note ? (
                        <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                          {entry.note}
                        </p>
                      ) : null}
                    </li>
                  ))}
              </ol>
            )}
          </div>

          <div
            className="bg-white rounded-2xl p-6 flex flex-col gap-4"
            style={{ border: '1px solid var(--color-border-card)' }}
          >
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-subtle)' }}>
              Activity history
            </p>
            {activitiesLoading ? (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                Loading activity…
              </p>
            ) : activities.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                No activity recorded yet.
              </p>
            ) : (
              <>
                <ol className="relative flex flex-col gap-4 border-l pl-4" style={{ borderColor: 'var(--color-border)' }}>
                  {activities.map((activity) => (
                    <li key={activity.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          borderColor: 'var(--color-surface)',
                        }}
                      />
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-heading)' }}>
                        {activity.summary}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--color-subtle)' }}>
                        {new Date(activity.createdAt).toLocaleString()} ·{' '}
                        {activity.actor ? (activity.actor.username || activity.actor.email) : 'System'}
                      </p>
                    </li>
                  ))}
                </ol>
                {hasNextActivityPage && (
                  <button
                    type="button"
                    onClick={() => fetchNextActivityPage()}
                    disabled={isFetchingNextActivityPage}
                    className="self-start text-sm font-semibold text-primary hover:text-primary-dark transition-colors duration-150 disabled:opacity-50"
                  >
                    {isFetchingNextActivityPage ? 'Loading…' : 'Load more'}
                  </button>
                )}
              </>
            )}
          </div>

          <div
            className="bg-white rounded-2xl px-5 py-5 sm:px-6"
            style={{ border: '1px solid var(--color-border-card)' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex items-center justify-center rounded-lg shrink-0"
                  style={{ width: 32, height: 32, backgroundColor: 'var(--color-surface-hover)' }}
                >
                  <Calendar size={14} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-subtle)' }}>
                    Added
                  </p>
                  <p className="text-sm font-semibold text-body">
                    {new Date(contact.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                    <span className="font-normal ml-1.5" style={{ color: 'var(--color-subtle)' }}>
                      ({timeAgo(contact.createdAt)})
                    </span>
                  </p>
                </div>
              </div>

              <div className="hidden sm:block h-8 w-px" style={{ backgroundColor: 'var(--color-border-card)' }} />
              <div className="block sm:hidden h-px w-full" style={{ backgroundColor: 'var(--color-surface-hover)' }} />

              <div className="flex items-center gap-2.5">
                <div
                  className="flex items-center justify-center rounded-lg shrink-0"
                  style={{ width: 32, height: 32, backgroundColor: 'var(--color-surface-hover)' }}
                >
                  <Calendar size={14} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-subtle)' }}>
                    Last updated
                  </p>
                  <p className="text-sm font-semibold text-body">
                    {new Date(contact.updatedAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                    <span className="font-normal ml-1.5" style={{ color: 'var(--color-subtle)' }}>
                      ({timeAgo(contact.updatedAt)})
                    </span>
                  </p>
                </div>
              </div>

              <div className="sm:ml-auto">
                <p className="text-sm" style={{ color: 'var(--color-subtle)' }}>
                  ID: {contact.id.slice(0, 8)}…
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Delete confirmation — shadcn dialog, replacing the browser confirm() */}
      <Dialog open={showDeleteConfirm} onOpenChange={(v) => !v && setShowDeleteConfirm(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete contact</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogDescription>
              Delete <strong>{displayName || 'this contact'}</strong>? This cannot be undone.
            </DialogDescription>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteContact.isPending}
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

      {/* Lifecycle stage change requires a note — the Select above doesn't commit until this is confirmed. */}
      <Dialog open={pendingStage !== null} onOpenChange={(v) => { if (!v) { setPendingStage(null); setStatusNote('') } }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add a note</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 flex flex-col gap-3">
            <DialogDescription>
              Moving <strong>{displayName || 'this contact'}</strong> to{' '}
              <strong>{pendingStage}</strong>. A note is required for this change.
            </DialogDescription>
            <Textarea
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="What prompted this change?"
              rows={3}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => { setPendingStage(null); setStatusNote('') }}
            >
              Cancel
            </Button>
            <Button
              disabled={!statusNote.trim() || updateContactStatus.isPending}
              onClick={handleConfirmStageChange}
            >
              {updateContactStatus.isPending ? 'Saving…' : 'Confirm change'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </div>
  )
}

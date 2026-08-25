'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ChevronDown, Users } from 'lucide-react'
import { useContacts } from '@/lib/hooks/useContacts'
import { Skeleton } from '@/components/ui/skeleton'
import { WhatsAppButton } from '@/components/ui/whatsapp-button'
import StatusBadge from '@/features/workspace/contacts/StatusBadge'
import { initials, timeAgo } from '@/lib/utils'
import type { Event } from '@/lib/types/event.types'

interface EventContactsSectionProps {
  event: Event
}

/**
 * Contacts linked to this event, collapsed by default so the detail page
 * stays focused on the event itself rather than duplicating the contacts
 * table. Filtered server-side via the contacts endpoint's `eventId` param —
 * EventReport queries the same `{ eventId }` filters, so this shares that
 * cache entry rather than firing a second request.
 */
export default function EventContactsSection({ event }: EventContactsSectionProps) {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const [expanded, setExpanded] = useState(false)
  const { data, isLoading, isError } = useContacts({ eventId: event.id })
  const linkedContacts = data?.data ?? []

  return (
    <div className="rounded-2xl border border-border-card bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-3 px-5 sm:px-6 py-4 text-left hover:bg-surface-hover transition-colors duration-150"
      >
        <div className="flex items-center gap-2.5">
          <p className="text-sm font-bold uppercase tracking-widest text-subtle">Contacts</p>
          {!isLoading && (
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-sm font-semibold text-muted-foreground">
              {linkedContacts.length}
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-subtle transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="border-t border-border-subtle px-5 sm:px-6 py-4">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[52px] rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Could not load contacts.</p>
          ) : linkedContacts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Users size={20} className="text-subtle" />
              <p className="text-sm text-muted-foreground">No contacts linked to this event yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {linkedContacts.map((contact) => {
                const name = [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Unnamed'
                return (
                  <Link
                    key={contact.id}
                    href={`/${workspaceId}/contacts/${contact.id}`}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-surface-hover"
                    style={{ border: '1px solid var(--color-surface-hover)' }}
                  >
                    <div
                      className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
                      style={{ width: 34, height: 34, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary)' }}
                    >
                      {initials(contact.firstName, contact.lastName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-heading truncate">{name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {contact.evangelist ?? 'Unassigned'} · {timeAgo(contact.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {contact.phone && (
                        <WhatsAppButton phone={contact.phone} contactName={name} variant="icon" />
                      )}
                      <StatusBadge stage={contact.stage ?? 'New Contact'} />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

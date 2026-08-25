'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowUpRight, HeartHandshake } from 'lucide-react'
import { WhatsAppButton } from '@/components/ui/whatsapp-button'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useContacts } from '@/lib/hooks/useContacts'
import { contactIdleDays } from '@/lib/utils/care-cadence'
import { initials } from '@/lib/utils'

const PREVIEW_SIZE = 5

function UpcomingFollowUpsSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 flex flex-col" style={{ border: '1px solid var(--color-border-card)' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold" style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-heading)' }}>
          Upcoming follow-ups
        </h3>
      </div>
      <div className="flex flex-col gap-2">
        {Array.from({ length: PREVIEW_SIZE }).map((_, i) => (
          <Skeleton key={i} className="h-[60px] rounded-xl" />
        ))}
      </div>
    </div>
  )
}

/**
 * Contacts whose care cadence has lapsed — a lighter preview of the same
 * `careState: 'overdue'` filter the full Shepherd Board uses (see
 * features/care-cadences/ShepherdBoard.tsx), not a task list. Contacts have
 * no "task" field, so "days quiet" (time since last activity) is the real
 * signal here, not a fabricated task label.
 */
export default function UpcomingFollowUps() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const { data, isLoading, isError, error } = useContacts({
    careState: 'overdue',
    limit: PREVIEW_SIZE,
    offset: 0,
  })
  const contacts = data?.data ?? []

  if (isLoading) return <UpcomingFollowUpsSkeleton />

  return (
    <div className="bg-white rounded-2xl p-5 flex flex-col" style={{ border: '1px solid var(--color-border-card)' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold" style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-heading)' }}>
          Upcoming follow-ups
        </h3>
        <Link
          href={`/${workspaceId}/contacts`}
          className="flex items-center gap-1 font-semibold text-sm text-primary hover:text-primary-bright transition-colors duration-150"
        >
          View all <ArrowUpRight size={14} />
        </Link>
      </div>

      {isError ? (
        <ErrorState error={error} fallbackMessage="Could not load follow-ups." />
      ) : contacts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <HeartHandshake size={22} className="text-subtle" />
          <p className="text-sm text-muted-foreground">No overdue follow-ups right now.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {contacts.map((contact) => {
            const name = [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Unnamed'
            const idle = contactIdleDays(contact)
            return (
              // Two independent regions rather than one wrapping <Link>:
              // WhatsAppButton renders its own <a>, and nesting an anchor
              // inside an anchor is invalid HTML and breaks click targeting.
              <div
                key={contact.id}
                className="flex items-center justify-between rounded-xl px-4 py-3"
                style={{ border: '1px solid var(--color-surface-hover)' }}
              >
                <Link
                  href={`/${workspaceId}/contacts/${contact.id}`}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  <div
                    className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
                    style={{ width: 36, height: 36, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary)' }}
                  >
                    {initials(contact.firstName, contact.lastName)}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="font-semibold truncate"
                      style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}
                    >
                      {name}
                    </p>
                    <p
                      className="truncate"
                      style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-primary-bright)' }}
                    >
                      {contact.stage}
                    </p>
                  </div>
                </Link>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  {contact.phone && (
                    <WhatsAppButton phone={contact.phone} contactName={name} variant="icon" />
                  )}
                  <p className="font-medium whitespace-nowrap" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-destructive)' }}>
                    {idle}d quiet
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

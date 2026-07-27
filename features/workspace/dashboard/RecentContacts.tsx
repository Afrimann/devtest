'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowUpRight, Users } from 'lucide-react'
import StatusBadge from '@/features/workspace/contacts/StatusBadge'
import { ErrorState } from '@/components/ui/error-state'
import { useRecentContactsAnalytics } from '@/lib/hooks/useAnalytics'
import { STATUS_TO_STAGE, type ContactStatus } from '@/lib/types/contact.types'
import { initials, timeAgo } from '@/lib/utils'

function RecentContactsSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
        <h3 className="font-bold text-lg text-heading">Recent contacts</h3>
      </div>
      <div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-border-subtle last:border-b-0">
            <div className="h-9.5 w-9.5 rounded-full bg-surface-hover animate-pulse shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div className="h-3.5 w-1/3 rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-surface-hover animate-pulse" />
            </div>
            <div className="hidden sm:block h-6 w-20 rounded-full bg-surface-hover animate-pulse shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function RecentContacts() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const { data, isLoading, isError, error } = useRecentContactsAnalytics(6)
  const contacts = data?.data ?? []

  if (isLoading) return <RecentContactsSkeleton />

  return (
    <div className="bg-surface rounded-2xl border border-border-card">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
        <h3 className="font-bold text-lg text-heading">Recent contacts</h3>
        <Link
          href={`/${workspaceId}/contacts`}
          className="flex items-center gap-1 font-semibold text-sm text-primary-dark hover:text-primary transition-colors duration-150"
        >
          View all <ArrowUpRight size={14} />
        </Link>
      </div>

      {isError ? (
        <ErrorState error={error} fallbackMessage="Could not load recent contacts." className="border-none rounded-t-none" />
      ) : contacts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
          <Users size={22} className="text-subtle" />
          <p className="text-sm text-muted-foreground">No contacts yet.</p>
        </div>
      ) : (
        <div>
          {contacts.map((c) => {
            const name = [c.firstName, c.lastName].filter(Boolean).join(' ')
            const stage = STATUS_TO_STAGE[c.status as ContactStatus]
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-border-subtle last:border-b-0"
              >
                {/* Avatar */}
                <div
                  className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
                  style={{ width: 38, height: 38, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary)' }}
                >
                  {initials(c.firstName, c.lastName)}
                </div>

                {/* Name + sub-text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 sm:block">
                    <p className="font-semibold truncate text-base text-heading">{name}</p>
                    {stage && (
                      <span className="sm:hidden shrink-0">
                        <StatusBadge stage={stage} />
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {c.phone ?? c.email ?? 'No contact info'}
                    {c.viaQr && ' · via QR'}
                  </p>
                </div>

                {/* Desktop: badge + time */}
                <div className="hidden sm:flex items-center gap-4 shrink-0">
                  {stage && <StatusBadge stage={stage} />}
                  <p className="text-sm text-subtle text-right" style={{ minWidth: 100 }}>
                    {timeAgo(c.createdAt)}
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

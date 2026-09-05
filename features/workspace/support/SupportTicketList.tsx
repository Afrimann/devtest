'use client'

import { Paperclip, LifeBuoy } from 'lucide-react'
import { ErrorState } from '@/components/ui/error-state'
import { timeAgo } from '@/lib/utils'
import type { SupportTicket } from '@/lib/types/support.types'

interface SupportTicketListProps {
  tickets: SupportTicket[]
  isLoading: boolean
  isError: boolean
  error?: unknown
  onSelect: (ticket: SupportTicket) => void
}

export default function SupportTicketList({ tickets, isLoading, isError, error, onSelect }: SupportTicketListProps) {
  if (isLoading) {
    return (
      <>
        <div className="sm:hidden"><MobileTicketsSkeleton /></div>
        <div className="hidden sm:block"><TicketsTableSkeleton /></div>
      </>
    )
  }

  if (isError) {
    return <ErrorState error={error} fallbackMessage="Failed to load your support tickets. Please refresh and try again." />
  }

  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-white py-20 text-center">
        <div
          className="flex items-center justify-center rounded-2xl"
          style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
        >
          <LifeBuoy size={26} className="text-success-text" />
        </div>
        <div>
          <p className="text-sm font-semibold text-heading">No support tickets yet</p>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs">
            Submit a ticket and our team will get back to you within one business day.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile: card list */}
      <div className="sm:hidden flex flex-col gap-2">
        {tickets.map((ticket) => (
          <MobileTicketCard key={ticket.id} ticket={ticket} onSelect={() => onSelect(ticket)} />
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden sm:block bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  SUBJECT
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  MESSAGE
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  ATTACHMENT
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  SUBMITTED
                </th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="transition-colors duration-100 cursor-pointer"
                  style={{ borderBottom: '1px solid var(--color-surface-hover)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-muted)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  onClick={() => onSelect(ticket)}
                >
                  <td className="px-4 py-3.5 max-w-56">
                    <p className="font-semibold truncate" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}>
                      {ticket.subject}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 max-w-md">
                    <p className="truncate" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-muted)' }}>
                      {ticket.message}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    {ticket.attachmentUrl ? (
                      <span className="inline-flex items-center gap-1.5" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-primary-dark)' }}>
                        <Paperclip size={12} />
                        Attached
                      </span>
                    ) : (
                      <span style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-subtle)' }}>—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-subtle)', whiteSpace: 'nowrap' }}>
                    {timeAgo(ticket.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

// ─── Mobile card ────────────────────────────────────────────────────────────

function MobileTicketCard({ ticket, onSelect }: { ticket: SupportTicket; onSelect: () => void }) {
  return (
    <div
      className="rounded-2xl border border-border-card bg-surface overflow-hidden cursor-pointer transition-colors duration-150"
      onClick={onSelect}
    >
      <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-heading">{ticket.subject}</p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{ticket.message}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-2.5">
        <span className="truncate text-sm text-subtle">{timeAgo(ticket.createdAt)}</span>
        {ticket.attachmentUrl && (
          <span className="inline-flex items-center gap-1.5 shrink-0 text-sm text-primary-dark">
            <Paperclip size={12} />
            Attached
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Skeletons ───────────────────────────────────────────────────────────────

function MobileTicketsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid var(--color-border-card)', backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex flex-col gap-1.5 px-4 pt-3.5 pb-3">
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: '55%', height: 14 }} />
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: '80%', height: 13 }} />
          </div>
          <div
            className="flex items-center justify-between px-4 py-2.5"
            style={{ borderTop: '1px solid var(--color-surface-hover)' }}
          >
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: 70, height: 12 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const COLS = ['SUBJECT', 'MESSAGE', 'ATTACHMENT', 'SUBMITTED']

function TicketsTableSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
              {COLS.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider"
                  style={{ color: 'var(--color-subtle)' }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 120, height: 13 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 220, height: 13 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 64, height: 13 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 64, height: 13 }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

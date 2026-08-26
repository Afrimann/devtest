'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Clock, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCareCadences } from '@/lib/hooks/useCareCadences'
import { useContacts, useTouchContact } from '@/lib/hooks/useContacts'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { CareCadence, CareSeverity } from '@/lib/types/care-cadence.types'
import type { Contact } from '@/lib/types/contact.types'
import {
  cadenceForContact,
  contactCareSeverity,
  contactIdleDays,
  reachedCheckpointDay,
} from '@/lib/utils/care-cadence'
import EmptyAttentionState from './EmptyAttentionState'

const COLUMNS: { key: CareSeverity; label: string; icon: LucideIcon; hint: string }[] = [
  { key: 'NUDGE', label: 'Nudges', icon: Zap, hint: 'Due — nudge severity' },
  { key: 'ATTENTION', label: 'Attention', icon: Clock, hint: 'Overdue — attention' },
  { key: 'URGENT', label: 'Urgent', icon: AlertTriangle, hint: 'Overdue — urgent' },
]

const CARE_PAGE_SIZE = 100

export function ShepherdBoardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3" data-testid="shepherd-board-skeleton">
      {COLUMNS.map((col) => (
        <div key={col.key} className="rounded-2xl border border-border-card bg-surface p-4">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-hover" />
            <div className="h-4 w-24 animate-pulse rounded bg-surface-hover" />
          </div>
          <div className="flex flex-col gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-surface-hover" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function BoardCard({ contact, cadences }: { contact: Contact; cadences: CareCadence[] }) {
  const router = useRouter()
  const workspaceId = useWorkspaceStore((s) => s.workspace?.id)
  const touch = useTouchContact()
  const cadence = cadenceForContact(contact, cadences)
  const idle = contactIdleDays(contact)
  const checkpoint = cadence ? reachedCheckpointDay(idle, cadence.checkpoints) : null
  const name = [contact.firstName, contact.lastName].filter(Boolean).join(' ')

  return (
    <article className="rounded-xl border border-border bg-surface-muted/40 p-3">
      <button
        type="button"
        onClick={() => workspaceId && router.push(`/${workspaceId}/contacts/${contact.id}`)}
        className="w-full text-left"
      >
        <p className="text-sm font-semibold text-heading truncate">{name || 'Unnamed'}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {contact.stage}
          {contact.evangelist ? ` · ${contact.evangelist}` : ''}
        </p>
        <p className="mt-1 text-xs text-subtle">
          {idle} day{idle !== 1 ? 's' : ''} quiet
          {checkpoint != null ? ` · day ${checkpoint}` : ''}
          {cadence ? ` · ${cadence.name}` : ''}
        </p>
      </button>
      <button
        type="button"
        disabled={touch.isPending}
        onClick={() => touch.mutate(contact.id)}
        className="mt-2 w-full rounded-lg border border-border bg-surface px-2 py-1.5 text-xs font-semibold text-body hover:bg-surface-hover disabled:opacity-50"
      >
        {touch.isPending ? 'Logging…' : 'Log touch'}
      </button>
    </article>
  )
}

export default function ShepherdBoard() {
  const { data: cadencesData, isLoading: cadencesLoading } = useCareCadences()
  const dueQuery = useContacts({ careState: 'due', limit: CARE_PAGE_SIZE, offset: 0 })
  const overdueQuery = useContacts({ careState: 'overdue', limit: CARE_PAGE_SIZE, offset: 0 })

  const cadences = useMemo(() => cadencesData?.data ?? [], [cadencesData])
  const isLoading = cadencesLoading || dueQuery.isLoading || overdueQuery.isLoading

  const columns = useMemo(() => {
    const buckets: Record<CareSeverity, Contact[]> = {
      NUDGE: [],
      ATTENTION: [],
      URGENT: [],
    }

    for (const contact of dueQuery.data?.data ?? []) {
      buckets[contactCareSeverity(contact, cadences, 'due')].push(contact)
    }
    for (const contact of overdueQuery.data?.data ?? []) {
      buckets[contactCareSeverity(contact, cadences, 'overdue')].push(contact)
    }

    return buckets
  }, [cadences, dueQuery.data, overdueQuery.data])

  if (isLoading) return <ShepherdBoardSkeleton />

  if (dueQuery.isError && overdueQuery.isError) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        Could not load contacts that need care. You may need CONTACT_READ permission.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {COLUMNS.map(({ key, label, icon: Icon, hint }) => {
        const contacts = columns[key]
        return (
          <section
            key={key}
            className="flex min-h-[240px] flex-col rounded-2xl border border-border-card bg-surface"
          >
            <header className="flex items-center gap-2.5 border-b border-border-subtle px-4 py-3">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--color-success-muted)' }}
              >
                <Icon size={15} className="text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-heading">{label}</h3>
                <p className="text-xs text-subtle">{hint}</p>
              </div>
              <span className="ml-auto rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {contacts.length}
              </span>
            </header>
            <div className="flex flex-1 flex-col gap-2 p-3">
              {contacts.length === 0 ? (
                <EmptyAttentionState
                  title="Nothing here"
                  description="Contacts that hit this checkpoint will show up as cards."
                />
              ) : (
                contacts.map((contact) => (
                  <BoardCard key={contact.id} contact={contact} cadences={cadences} />
                ))
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

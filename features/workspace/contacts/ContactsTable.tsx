'use client'

import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { initials } from '@/lib/utils'
import StatusBadge from './StatusBadge'
import SourceTag from './SourceTag'
import { ContactActions } from './ContactActions'
import type { Contact } from '@/lib/types/contact.types'
import { WhatsAppButton } from '@/components/ui/whatsapp-button'
import { ErrorState } from '@/components/ui/error-state'

export interface TableContact {
  id: string
  name: string
  initials: string
  city?: string
  phone?: string
  stage: 'New Contact' | 'Contacted' | 'Interested' | 'Discipleship' | 'Joined Church'
  source: 'QR' | 'MANUAL' | 'IMPORT' | 'EVENT'
  evangelist?: string
  eventName?: string
  lastInteraction: string
  canUpdate: boolean
  canDelete: boolean
  rawContact?: Contact
}

interface ContactsTableProps {
  contacts: TableContact[]
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  isLoading: boolean
  isError: boolean
  error?: unknown
  canEdit?: boolean
}

export default function ContactsTable({
  contacts,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  isLoading,
  isError,
  error,
  canEdit = true,
}: ContactsTableProps) {
  const router = useRouter()
  const workspace = useWorkspaceStore((s) => s.workspace)
  const allSelected = contacts.length > 0 && selectedIds.size === contacts.length

  function navigate(contact: TableContact) {
    if (workspace) router.push(`/${workspace.id}/contacts/${contact.id}`)
  }

  if (isLoading) {
    return (
      <>
        <div className="sm:hidden"><MobileContactsSkeleton /></div>
        <div className="hidden sm:block"><ContactsTableSkeleton /></div>
      </>
    )
  }

  if (isError) {
    return <ErrorState error={error} fallbackMessage="Failed to load contacts. Please refresh and try again." />
  }

  if (contacts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-white py-20 text-center">
        <div
          className="flex items-center justify-center rounded-2xl"
          style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
        >
          <Users size={26} className="text-success-text" />
        </div>
        <div>
          <p className="text-sm font-semibold text-heading">No contacts found</p>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs">
            Add your first contact manually, import a CSV, or share your QR code.
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile: card list */}
      <div className="sm:hidden flex flex-col gap-2">
        {contacts.map((contact) => (
          <MobileContactCard
            key={contact.id}
            contact={contact}
            isSelected={selectedIds.has(contact.id)}
            onToggleSelect={() => onToggleSelect(contact.id)}
            onNavigate={() => navigate(contact)}
            canEdit={canEdit}
          />
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden sm:block bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
                {canEdit && (
                  <th className="px-4 py-3.5 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={onToggleSelectAll}
                      className="rounded border-border cursor-pointer accent-primary-bright"
                    />
                  </th>
                )}
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  NAME
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  PHONE
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  STAGE
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  SOURCE
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  EVANGELIST
                </th>
                <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: 'var(--color-subtle)' }}>
                  LAST INTERACTION
                </th>
                {canEdit && <th className="px-4 py-3.5 w-10" />}
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => {
                const isSelected = selectedIds.has(contact.id)
                return (
                  <tr
                    key={contact.id}
                    className="transition-colors duration-100 cursor-pointer"
                    style={{
                      borderBottom: '1px solid var(--color-surface-hover)',
                      backgroundColor: isSelected ? 'var(--color-surface-active)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--color-surface-muted)'
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                    onClick={() => navigate(contact)}
                  >
                    {canEdit && (
                      <td className="px-4 py-3.5 w-10" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(contact.id)}
                          className="rounded border-border cursor-pointer accent-primary-bright"
                        />
                      </td>
                    )}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex items-center justify-center rounded-full font-bold shrink-0"
                          style={{ width: 36, height: 36, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary-bright)', fontSize: 'var(--font-size-sm)' }}
                        >
                          {contact.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold truncate" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}>
                            {contact.name}
                          </p>
                          {(contact.city || contact.eventName) && (
                            <p className="truncate" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-subtle)' }}>
                              {[contact.city, contact.eventName].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5" style={{ color: 'var(--color-muted)', fontSize: 'var(--font-size-md)' }}>
                      {contact.phone || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge stage={contact.stage} />
                    </td>
                    <td className="px-4 py-3.5">
                      <SourceTag source={contact.source} />
                    </td>
                    <td className="px-4 py-3.5">
                      {contact.evangelist ? (
                        <div className="flex items-center gap-2">
                          <div
                            className="flex items-center justify-center rounded-full font-bold shrink-0"
                            style={{ width: 28, height: 28, backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-muted)', fontSize: 10 }}
                          >
                            {initials(contact.evangelist)}
                          </div>
                          <span style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-body)' }}>{contact.evangelist}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-subtle)' }}>—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-subtle)', whiteSpace: 'nowrap' }}>
                      {contact.lastInteraction}
                    </td>
                    {canEdit && (
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        {contact.rawContact && (
                          <ContactActions
                            contact={contact.rawContact}
                            canUpdate={contact.canUpdate}
                            canDelete={contact.canDelete}
                          />
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

// ─── Mobile card ────────────────────────────────────────────────────────────

function MobileContactCard({
  contact,
  isSelected,
  onToggleSelect,
  onNavigate,
  canEdit,
}: {
  contact: TableContact
  isSelected: boolean
  onToggleSelect: () => void
  onNavigate: () => void
  canEdit: boolean
}) {
  return (
    <div
      className="rounded-xl overflow-hidden cursor-pointer"
      style={{
        border: `1px solid ${isSelected ? 'var(--color-success-ring)' : 'var(--color-border-card)'}`,
        backgroundColor: isSelected ? 'var(--color-surface-active)' : 'var(--color-surface)',
      }}
      onClick={onNavigate}
    >
      {/* Identity row */}
      <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
        {canEdit && (
          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              className="rounded border-border cursor-pointer accent-primary-bright"
            />
          </div>
        )}

        <div
          className="flex items-center justify-center rounded-full font-bold shrink-0"
          style={{ width: 40, height: 40, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary-bright)', fontSize: 'var(--font-size-sm)' }}
        >
          {contact.initials}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}>
            {contact.name}
          </p>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted)', marginTop: 2 }}>
            {contact.phone || '—'}
          </p>
          {contact.eventName && (
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-subtle)', marginTop: 1 }}>{contact.eventName}</p>
          )}
        </div>

        {canEdit && contact.rawContact && (
          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
            <ContactActions
              contact={contact.rawContact}
              canUpdate={contact.canUpdate}
              canDelete={contact.canDelete}
            />
          </div>
        )}
      </div>

      {/* Metadata strip */}
      <div
        className="flex items-center justify-between gap-2 px-4 py-2.5"
        style={{ borderTop: '1px solid var(--color-surface-hover)' }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <StatusBadge stage={contact.stage} />
          <SourceTag source={contact.source} />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {contact.phone && (
            <WhatsAppButton phone={contact.phone} contactName={contact.name} variant="icon" />
          )}
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-subtle)' }}>
            {contact.lastInteraction}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Skeletons ───────────────────────────────────────────────────────────────

function MobileContactsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid var(--color-border-card)', backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
            <div className="w-4 h-4 rounded animate-pulse bg-surface-hover shrink-0" />
            <div className="rounded-full animate-pulse bg-surface-hover shrink-0" style={{ width: 40, height: 40 }} />
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="rounded animate-pulse bg-surface-hover" style={{ width: '55%', height: 14 }} />
              <div className="rounded animate-pulse bg-surface-hover" style={{ width: '35%', height: 13 }} />
            </div>
            <div className="rounded animate-pulse bg-surface-hover shrink-0" style={{ width: 28, height: 28 }} />
          </div>
          <div
            className="flex items-center justify-between px-4 py-2.5"
            style={{ borderTop: '1px solid var(--color-surface-hover)' }}
          >
            <div className="flex items-center gap-1.5">
              <div className="rounded-full animate-pulse bg-surface-hover" style={{ width: 86, height: 22 }} />
              <div className="rounded-full animate-pulse bg-surface-hover" style={{ width: 52, height: 22 }} />
            </div>
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: 48, height: 12 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const COLS = ['NAME', 'PHONE', 'STAGE', 'SOURCE', 'EVANGELIST', 'LAST INTERACTION', '']

function ContactsTableSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
              <th className="px-4 py-3.5 w-10">
                <div className="w-4 h-4 rounded animate-pulse bg-surface-hover" />
              </th>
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
            {Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--color-surface-hover)' }}>
                <td className="px-4 py-3.5 w-10">
                  <div className="w-4 h-4 rounded animate-pulse bg-surface-hover" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full animate-pulse bg-surface-hover shrink-0" style={{ width: 36, height: 36 }} />
                    <div className="flex flex-col gap-1.5">
                      <div className="rounded animate-pulse bg-surface-hover" style={{ width: 110, height: 13 }} />
                      <div className="rounded animate-pulse bg-surface-hover" style={{ width: 68, height: 11 }} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 96, height: 13 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded-full animate-pulse bg-surface-hover" style={{ width: 90, height: 24 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded-full animate-pulse bg-surface-hover" style={{ width: 52, height: 22 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full animate-pulse bg-surface-hover shrink-0" style={{ width: 28, height: 28 }} />
                    <div className="rounded animate-pulse bg-surface-hover" style={{ width: 80, height: 13 }} />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 64, height: 13 }} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-surface-hover" style={{ width: 28, height: 28 }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

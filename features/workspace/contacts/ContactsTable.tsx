'use client'

import { useRouter } from 'next/navigation'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { initials } from '@/lib/utils'
import StatusBadge from './StatusBadge'
import SourceTag from './SourceTag'
import { ContactActions } from './ContactActions'
import type { Contact } from '@/lib/types/contact.types'

export interface TableContact {
  id: string
  name: string
  initials: string
  city?: string
  phone?: string
  stage: 'New Contact' | 'Contacted' | 'Interested' | 'Discipleship' | 'Joined Church'
  source: 'QR' | 'MANUAL' | 'IMPORT' | 'EVENT'
  evangelist?: string
  lastInteraction: string
  rawContact?: Contact
}

interface ContactsTableProps {
  contacts: TableContact[]
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  isLoading: boolean
  isError: boolean
  canEdit?: boolean
  canUpdate?: boolean
  canDelete?: boolean
}

export default function ContactsTable({
  contacts,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  isLoading,
  isError,
  canEdit = true,
  canUpdate = true,
  canDelete = true,
}: ContactsTableProps) {
  const router = useRouter()
  const workspace = useWorkspaceStore((s) => s.workspace)
  const allSelected = contacts.length > 0 && selectedIds.size === contacts.length

  if (isLoading) {
    return <ContactsTableSkeleton />
  }

  if (isError) {
    return (
      <p className="text-center py-20 text-sm" style={{ color: '#ef4444' }}>
        Failed to load contacts. Please refresh and try again.
      </p>
    )
  }

  if (contacts.length === 0) {
    return (
      <p className="text-center py-20 text-sm" style={{ color: '#9ca3af' }}>
        No contacts found.
      </p>
    )
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f0f0f0' }}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
              {canEdit && (
                <th className="px-4 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onToggleSelectAll}
                    className="rounded border-gray-300 cursor-pointer accent-[#2E9E52]"
                  />
                </th>
              )}
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
                NAME
              </th>
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
                PHONE
              </th>
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
                STAGE
              </th>
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
                SOURCE
              </th>
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
                EVANGELIST
              </th>
              <th className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider" style={{ color: '#9ca3af' }}>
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
                    borderBottom: '1px solid #f3f4f6',
                    backgroundColor: isSelected ? '#f0fdf4' : 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = '#f9fafb'
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                  onClick={() => {
                    if (workspace) router.push(`/${workspace.id}/contacts/${contact.id}`)
                  }}
                >
                  {canEdit && (
                    <td className="px-4 py-3.5 w-10" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(contact.id)}
                        className="rounded border-gray-300 cursor-pointer accent-[#2E9E52]"
                      />
                    </td>
                  )}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex items-center justify-center rounded-full font-bold shrink-0"
                        style={{ width: 36, height: 36, backgroundColor: '#e8f5ee', color: '#2E9E52', fontSize: 12 }}
                      >
                        {contact.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate" style={{ fontSize: 14, color: '#111827' }}>
                          {contact.name}
                        </p>
                        {contact.city && (
                          <p className="truncate" style={{ fontSize: 12, color: '#9ca3af' }}>
                            {contact.city}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5" style={{ color: '#6b7280', fontSize: 14 }}>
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
                          style={{ width: 28, height: 28, backgroundColor: '#f3f4f6', color: '#6b7280', fontSize: 10 }}
                        >
                          {initials(contact.evangelist)}
                        </div>
                        <span style={{ fontSize: 14, color: '#374151' }}>{contact.evangelist}</span>
                      </div>
                    ) : (
                      <span style={{ fontSize: 14, color: '#9ca3af' }}>—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5" style={{ fontSize: 13, color: '#9ca3af', whiteSpace: 'nowrap' }}>
                    {contact.lastInteraction}
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      {contact.rawContact && (
                        <ContactActions
                          contact={contact.rawContact}
                          canUpdate={canUpdate}
                          canDelete={canDelete}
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
  )
}

const COLS = ['NAME', 'PHONE', 'STAGE', 'SOURCE', 'EVANGELIST', 'LAST INTERACTION', '']

function ContactsTableSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f0f0f0' }}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
              <th className="px-4 py-3.5 w-10">
                <div className="w-4 h-4 rounded animate-pulse bg-gray-100" />
              </th>
              {COLS.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3.5 text-left font-semibold text-[10px] tracking-wider"
                  style={{ color: '#9ca3af' }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td className="px-4 py-3.5 w-10">
                  <div className="w-4 h-4 rounded animate-pulse bg-gray-100" />
                </td>
                {/* Name */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full animate-pulse bg-gray-100 shrink-0" style={{ width: 36, height: 36 }} />
                    <div className="flex flex-col gap-1.5">
                      <div className="rounded animate-pulse bg-gray-100" style={{ width: 110, height: 13 }} />
                      <div className="rounded animate-pulse bg-gray-100" style={{ width: 68, height: 11 }} />
                    </div>
                  </div>
                </td>
                {/* Phone */}
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-gray-100" style={{ width: 96, height: 13 }} />
                </td>
                {/* Stage pill */}
                <td className="px-4 py-3.5">
                  <div className="rounded-full animate-pulse bg-gray-100" style={{ width: 90, height: 24 }} />
                </td>
                {/* Source chip */}
                <td className="px-4 py-3.5">
                  <div className="rounded-full animate-pulse bg-gray-100" style={{ width: 52, height: 22 }} />
                </td>
                {/* Evangelist */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full animate-pulse bg-gray-100 shrink-0" style={{ width: 28, height: 28 }} />
                    <div className="rounded animate-pulse bg-gray-100" style={{ width: 80, height: 13 }} />
                  </div>
                </td>
                {/* Last interaction */}
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-gray-100" style={{ width: 64, height: 13 }} />
                </td>
                {/* Actions */}
                <td className="px-4 py-3.5">
                  <div className="rounded animate-pulse bg-gray-100" style={{ width: 28, height: 28 }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

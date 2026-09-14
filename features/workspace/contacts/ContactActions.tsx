'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { MoreHorizontal, Eye, Pencil, Trash2, UserCog, ChevronLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useDeleteContact, useAssignContacts } from '@/lib/hooks/useContacts'
import { useMembers } from '@/lib/hooks/useTeams'
import { useUIStore } from '@/lib/stores/ui.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { MemberAssignList } from './AssignMemberMenu'
import type { Contact } from '@/lib/types/contact.types'

interface Props {
  contact: Contact
  canUpdate?: boolean
  canDelete?: boolean
}

export function ContactActions({ contact, canUpdate = true, canDelete = true }: Props) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [view, setView] = useState<'main' | 'assign'>('main')
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const deleteContact = useDeleteContact()
  const assignContacts = useAssignContacts()
  const openEditContact = useUIStore((state) => state.openEditContact)
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { data: membersData } = useMembers(workspace?.id)
  const members = membersData?.data ?? []


  function openMenu() {
    if (!btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    // flip upward if near bottom of viewport
    const spaceBelow = window.innerHeight - rect.bottom
    const itemCount = 1 + (canUpdate ? 2 : 0) + (canDelete ? 1 : 0)
    const menuHeight = confirmDelete ? 100 : itemCount * 36 + (canDelete ? 9 : 0)
    const top = spaceBelow < menuHeight ? rect.top - menuHeight - 4 : rect.bottom + 4
    setPos({ top, left: rect.right - 176 })
    setConfirmDelete(false)
    setView('main')
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    function onOutside(e: MouseEvent) {
      if (
        menuRef.current?.contains(e.target as Node) ||
        btnRef.current?.contains(e.target as Node)
      ) return
      close()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function close() {
    setOpen(false)
    setConfirmDelete(false)
    setView('main')
  }

  function handleDelete() {
    deleteContact.mutate(contact.id, {
      onSettled: () => close(),
    })
  }

  function handleAssign(memberId: string) {
    assignContacts.mutate(
      { contactIds: [contact.id], assignedMemberId: memberId },
      { onSuccess: () => close() },
    )
  }

  const displayName = [contact.firstName, contact.lastName].filter(Boolean).join(' ')

  const menu = (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        width: 176,
        zIndex: 9999,
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        boxShadow: '0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)',
        overflow: 'hidden',
      }}
    >
      {confirmDelete ? (
        <div className="p-3.5">
          <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-body)' }}>
            Delete <strong>{displayName}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 rounded-lg py-1.5 text-sm font-semibold transition-colors duration-150"
              style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-body)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-border)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)')}
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteContact.isPending}
              className="flex-1 rounded-lg py-1.5 text-sm font-semibold text-white transition-colors duration-150 disabled:opacity-60"
              style={{ backgroundColor: 'var(--color-destructive)' }}
              onMouseEnter={(e) => { if (!deleteContact.isPending) e.currentTarget.style.backgroundColor = 'var(--color-destructive)' }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-destructive)' }}
            >
              {deleteContact.isPending ? '…' : 'Delete'}
            </button>
          </div>
        </div>
      ) : view === 'assign' ? (
        <div className="py-1">
          <div className="flex items-center gap-1.5 px-2 pb-1.5 mb-1 border-b" style={{ borderColor: 'var(--color-surface-hover)' }}>
            <button
              onClick={() => setView('main')}
              className="flex items-center justify-center rounded-lg shrink-0"
              style={{ width: 24, height: 24, color: 'var(--color-subtle)' }}
              aria-label="Back"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-sm font-semibold" style={{ color: 'var(--color-heading)' }}>
              Assign to
            </span>
          </div>
          <MemberAssignList
            members={members}
            currentAssigneeId={contact.assignedMemberId}
            onSelect={handleAssign}
            isAssigning={assignContacts.isPending}
          />
        </div>
      ) : (
        <div className="py-1">
          <MenuItem
            icon={<Eye size={14} />}
            label="View contact"
            onClick={() => { close(); router.push(`/${workspace?.id}/contacts/${contact.id}`) }}
          />
          {canUpdate && (
            <MenuItem
              icon={<Pencil size={14} />}
              label="Edit contact"
              onClick={() => { close(); openEditContact(contact) }}
            />
          )}
          {canUpdate && (
            <MenuItem
              icon={<UserCog size={14} />}
              label="Assign to…"
              onClick={() => setView('assign')}
            />
          )}
          {canDelete && (
            <>
              <div style={{ height: 1, backgroundColor: 'var(--color-surface-hover)', margin: '2px 8px' }} />
              <MenuItem
                icon={<Trash2 size={14} />}
                label="Delete contact"
                danger
                onClick={() => setConfirmDelete(true)}
              />
            </>
          )}
        </div>
      )}
    </div>
  )

  return (
    <>
      <button
        ref={btnRef}
        onClick={openMenu}
        className="flex items-center justify-center rounded-lg transition-colors duration-150"
        style={{ width: 32, height: 32, color: 'var(--color-subtle)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        aria-label="Contact actions"
      >
        <MoreHorizontal size={16} />
      </button>

      {open && typeof document !== 'undefined' && createPortal(menu, document.body)}
    </>
  )
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors duration-150"
      style={{ color: danger ? 'var(--color-destructive)' : 'var(--color-body)' }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = danger ? 'var(--color-destructive-muted)' : 'var(--color-surface-muted)')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      {icon}
      {label}
    </button>
  )
}

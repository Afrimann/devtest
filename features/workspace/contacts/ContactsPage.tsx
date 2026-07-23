'use client'

import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import { Download, Upload, Plus, UserPen, QrCode } from 'lucide-react'
import { useContacts, useBulkDeleteContacts, useBatchUpdateContactStatus } from '@/lib/hooks/useContacts'
import { useUIStore } from '@/lib/stores/ui.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useUserStore } from '@/lib/stores/user.store'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { initials, timeAgo } from '@/lib/utils'
import { contactsToCSV, downloadCSV } from '@/lib/utils/csv'
import ContactsStats from './ContactsStats'
import ContactsToolbar, { FILTER_STAGES, type StageFilter } from './ContactsToolbar'
import ContactsTable, { type TableContact } from './ContactsTable'
import Pagination from './Pagination'
import ContactQrModal from './ContactQrModal'
import ImportContactsModal from './ImportContactsModal'
import type { Contact, ContactStage } from '@/lib/types/contact.types'
import { canActOnContact } from '@/lib/utils/contact-permissions'

function toTableContact(
  c: Contact,
  perms: { isOwner: boolean; currentMemberId?: string; canUpdate: boolean; canDelete: boolean },
): TableContact {
  const actionable = canActOnContact(c, perms)
  return {
    id: c.id,
    name: [c.firstName, c.lastName].filter(Boolean).join(' '),
    initials: initials(c.firstName, c.lastName),
    city: c.city,
    phone: c.phone,
    stage: c.stage ?? 'New Contact',
    source: c.source ?? 'MANUAL',
    evangelist: c.evangelist,
    eventName: c.eventName,
    lastInteraction: timeAgo(c.createdAt),
    canUpdate: perms.canUpdate && actionable,
    canDelete: perms.canDelete && actionable,
    rawContact: c,
  }
}

export default function ContactsPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<StageFilter>('All')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [addContactOpen, setAddContactOpen] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)

  const openContactModal = useUIStore((state) => state.openContactModal)
  const workspace = useWorkspaceStore((state) => state.workspace)
  const user = useUserStore((state) => state.user)
  const { data, isLoading, isError, error } = useContacts()
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const canCreate = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_CREATE'))
  const canUpdate = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_UPDATE'))
  const canDelete = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_DELETE'))
  const canEditContacts = canUpdate || canDelete
  const bulkDelete = useBulkDeleteContacts()
  const batchUpdateStatus = useBatchUpdateContactStatus()
  const contacts = data?.data ?? []

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { All: contacts.length }
    for (const stage of FILTER_STAGES.filter((s) => s !== 'All')) {
      const s = stage as ContactStage
      counts[stage] = contacts.filter((c) => (c.stage ?? 'New Contact') === s).length
    }
    return counts
  }, [contacts])

  const stats = useMemo(
    () => [
      { label: 'Total', value: contacts.length },
      { label: 'New Contact', value: stageCounts['New Contact'] ?? 0 },
      { label: 'Contacted', value: stageCounts['Contacted'] ?? 0 },
      { label: 'Interested', value: stageCounts['Interested'] ?? 0 },
      { label: 'Discipleship', value: stageCounts['Discipleship'] ?? 0 },
      { label: 'Joined Church', value: stageCounts['Joined Church'] ?? 0 },
    ],
    [contacts.length, stageCounts],
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return contacts.filter((c) => {
      const name = [c.firstName, c.lastName].filter(Boolean).join(' ').toLowerCase()
      const matchesSearch = !q || name.includes(q) || (c.phone ?? '').includes(q)
      const stage: ContactStage = c.stage ?? 'New Contact'
      const matchesStage = activeFilter === 'All' || stage === activeFilter
      return matchesSearch && matchesStage
    })
  }, [contacts, search, activeFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = (safeCurrentPage - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginated = filtered.slice(startIndex, endIndex)
  const tableContacts: TableContact[] = paginated.map((c) =>
    toTableContact(c, { isOwner, currentMemberId: currentMember?.id, canUpdate, canDelete }),
  )

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function handleToggleSelectAll() {
    if (selectedIds.size === tableContacts.length && tableContacts.length > 0) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(tableContacts.map((c) => c.id)))
    }
  }

  function handlePageChange(page: number) {
    setCurrentPage(page)
    setSelectedIds(new Set())
  }

  function handleRowsPerPageChange(rows: number) {
    setRowsPerPage(rows)
    setCurrentPage(1)
    setSelectedIds(new Set())
  }

  function handleFilterChange(filter: StageFilter) {
    setActiveFilter(filter)
    setCurrentPage(1)
    setSelectedIds(new Set())
  }

  function exportContacts(list: Contact[], suffix: string) {
    if (list.length === 0) {
      toast.info('No contacts to export.')
      return
    }
    const slug = workspaceName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    const date = new Date().toISOString().slice(0, 10)
    downloadCSV(`${slug || 'contacts'}-${suffix}-${date}.csv`, contactsToCSV(list))
  }

  function handleExportAll() {
    exportContacts(filtered, 'contacts')
  }

  function handleExportSelected() {
    exportContacts(contacts.filter((c) => selectedIds.has(c.id)), 'selected-contacts')
  }

  function handleBulkDelete() {
    bulkDelete.mutate([...selectedIds], {
      onSuccess: () => {
        setSelectedIds(new Set())
        setShowDeleteConfirm(false)
      },
    })
  }

  function handleChangeStage(stage: ContactStage) {
    batchUpdateStatus.mutate(
      { contactIds: [...selectedIds], stage },
      { onSuccess: () => setSelectedIds(new Set()) },
    )
  }

  const workspaceName = workspace?.name ?? 'your workspace'
  const evangelistId = currentMember?.id ?? user?.id

  return (
    <div className="p-4 md:p-6 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-bold" style={{ fontSize: 22, color: '#111827' }}>
            Contacts
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            {isLoading
              ? 'Loading…'
              : `${contacts.length} contact${contacts.length !== 1 ? 's' : ''} in ${workspaceName} workspace`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportAll}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold border transition-colors duration-150 hover:bg-gray-50"
            style={{ color: '#444444', borderColor: '#e5e7eb', backgroundColor: '#ffffff' }}
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export</span>
          </button>
          {canCreate && (
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold border transition-colors duration-150 hover:bg-gray-50"
              style={{ color: '#444444', borderColor: '#e5e7eb', backgroundColor: '#ffffff' }}
            >
              <Upload size={13} />
              <span className="hidden sm:inline">Import</span>
            </button>
          )}
          {canCreate && (
            <Popover open={addContactOpen} onOpenChange={setAddContactOpen}>
              <PopoverTrigger asChild>
                <button
                  data-testid="create-contact-btn"
                  className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all duration-150"
                  style={{ backgroundColor: '#1A7A3C' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#155c2d')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1A7A3C')}
                >
                  <Plus size={15} strokeWidth={2.5} />
                  <span>New Contact</span>
                </button>
              </PopoverTrigger>
              <PopoverContent align="end">
                <button
                  type="button"
                  data-testid="add-contact-manually-btn"
                  onClick={() => {
                    setAddContactOpen(false)
                    openContactModal()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-hover"
                >
                  <UserPen size={16} className="text-muted-foreground" />
                  Add manually
                </button>
                <button
                  type="button"
                  data-testid="add-contact-qr-btn"
                  onClick={() => {
                    setAddContactOpen(false)
                    setShowQrModal(true)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-hover"
                >
                  <QrCode size={16} className="text-muted-foreground" />
                  Use QR Code
                </button>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      <ContactsStats stats={stats} isLoading={isLoading} />

      <ContactsToolbar
        search={search}
        onSearchChange={setSearch}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        stageCounts={stageCounts}
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkDelete={() => setShowDeleteConfirm(true)}
        onExportSelected={handleExportSelected}
        onChangeStage={handleChangeStage}
        isBulkDeleting={bulkDelete.isPending}
        isChangingStage={batchUpdateStatus.isPending}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />

      <ContactQrModal
        open={showQrModal}
        onOpenChange={setShowQrModal}
        workspaceId={workspace?.id}
        evangelistId={evangelistId}
      />

      <ImportContactsModal open={showImportModal} onOpenChange={setShowImportModal} />

      <Dialog open={showDeleteConfirm} onOpenChange={(v) => !v && setShowDeleteConfirm(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete contacts</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogDescription>
              Delete <strong>{selectedIds.size}</strong> contact{selectedIds.size !== 1 ? 's' : ''}?
              This cannot be undone.
            </DialogDescription>
          </div>
          <DialogFooter>
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={bulkDelete.isPending}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-destructive hover:opacity-90 transition-opacity duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bulkDelete.isPending ? 'Deleting…' : `Delete ${selectedIds.size}`}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ContactsTable
        contacts={tableContacts}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        isLoading={isLoading}
        isError={isError}
        error={error}
        canEdit={canEditContacts}
      />

      {!isLoading && !isError && filtered.length > 0 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          rowsPerPage={rowsPerPage}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      )}
    </div>
  )
}

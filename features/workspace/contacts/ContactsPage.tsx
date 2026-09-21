'use client'

import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import { Download, Upload, Plus, UserPen, QrCode } from 'lucide-react'
import {
  useContacts,
  useFetchAllContacts,
  useBulkDeleteContacts,
  useBatchUpdateContactStatus,
  useAssignContacts,
} from '@/lib/hooks/useContacts'
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue'
import { useUIStore } from '@/lib/stores/ui.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useUserStore } from '@/lib/stores/user.store'
import { useCurrentMember, useMembers } from '@/lib/hooks/useTeams'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { initials, timeAgo } from '@/lib/utils'
import { contactsToCSV, downloadCSV } from '@/lib/utils/csv'
import ContactsStats from './ContactsStats'
import ContactsToolbar, { FILTER_STAGES, type StageFilter, type CareFilter } from './ContactsToolbar'
import ContactsTable, { type TableContact } from './ContactsTable'
import Pagination from '@/components/ui/pagination'
import ContactQrModal from './ContactQrModal'
import ImportContactsModal from './ImportContactsModal'
import { STAGE_TO_STATUS } from '@/lib/types/contact.types'
import type { Contact, ContactStage } from '@/lib/types/contact.types'
import { canActOnContact } from '@/lib/utils/contact-permissions'
import { useCareSummary } from '@/lib/hooks/useCareCadences'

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

/** Matches the API's own default page size. */
const PAGE_SIZE = 20

export default function ContactsPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<StageFilter>('All')
  const [careFilter, setCareFilter] = useState<CareFilter>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [addContactOpen, setAddContactOpen] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [pendingStage, setPendingStage] = useState<ContactStage | null>(null)
  const [statusNote, setStatusNote] = useState('')

  const openContactModal = useUIStore((state) => state.openContactModal)
  const workspace = useWorkspaceStore((state) => state.workspace)
  const user = useUserStore((state) => state.user)

  const debouncedSearch = useDebouncedValue(search, 300)
  const statusFilter = activeFilter === 'All' ? undefined : STAGE_TO_STATUS[activeFilter as ContactStage]

  // Unfiltered — powers the stats cards and per-stage tab counts, which
  // should reflect workspace-wide totals regardless of the current search/filter.
  // Its own isLoading is kept separate so the stats section doesn't flicker
  // into a loading state every time the (filtered) table query refetches.
  const { data: allData, isLoading: statsLoading } = useContacts()
  const allContacts = useMemo(() => allData?.data ?? [], [allData])

  // Search, stage filter, and pagination are all applied server-side — this
  // query returns exactly the rows for the current page, and `totalRecords`
  // is the grand total for those filters.
  const { data: careSummary } = useCareSummary()
  const { data, isLoading, isFetching, isError, error } = useContacts({
    q: debouncedSearch.trim() || undefined,
    status: statusFilter,
    careState: careFilter === 'all' ? undefined : careFilter,
    limit: PAGE_SIZE,
    offset: (currentPage - 1) * PAGE_SIZE,
  })
  // True only for a background refetch (new search/filter while previous
  // rows are still showing) — distinct from isLoading, which is just the
  // very first load with nothing to show yet.
  const isRefetching = isFetching && !isLoading
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const canCreate = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_CREATE'))
  const canUpdate = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_UPDATE'))
  const canDelete = isOwner || (!memberLoading && !!currentMember?.permissions.includes('CONTACT_DELETE'))
  const canEditContacts = canUpdate || canDelete
  const bulkDelete = useBulkDeleteContacts()
  const batchUpdateStatus = useBatchUpdateContactStatus()
  const assignContacts = useAssignContacts()
  const fetchAllContacts = useFetchAllContacts()
  const { data: membersData } = useMembers(workspace?.id)
  const members = membersData?.data ?? []
  const contacts = data?.data ?? []

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allContacts.length }
    for (const stage of FILTER_STAGES.filter((s) => s !== 'All')) {
      const s = stage as ContactStage
      counts[stage] = allContacts.filter((c) => (c.stage ?? 'New Contact') === s).length
    }
    return counts
  }, [allContacts])

  const stats = useMemo(
    () => [
      { label: 'Total', value: allContacts.length },
      { label: 'New Contact', value: stageCounts['New Contact'] ?? 0 },
      { label: 'Contacted', value: stageCounts['Contacted'] ?? 0 },
      { label: 'Interested', value: stageCounts['Interested'] ?? 0 },
      { label: 'Discipleship', value: stageCounts['Discipleship'] ?? 0 },
      { label: 'Joined Church', value: stageCounts['Joined Church'] ?? 0 },
    ],
    [allContacts.length, stageCounts],
  )

  // Page geometry comes from the server's total, not the rows in hand — the
  // query only ever holds one page's worth.
  const totalItems = data?.totalRecords ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = startIndex + contacts.length
  const tableContacts: TableContact[] = contacts.map((c) =>
    toTableContact(c, { isOwner, currentMemberId: currentMember?.id, canUpdate, canDelete }),
  )

  // If the filtered set shrinks under us (bulk delete on the last page), step
  // back rather than leaving the user on an out-of-range, empty page.
  if (currentPage > totalPages) {
    setCurrentPage(totalPages)
  }

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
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

  function handleFilterChange(filter: StageFilter) {
    setActiveFilter(filter)
    setCurrentPage(1)
    setSelectedIds(new Set())
  }

  function handleCareFilterChange(filter: CareFilter) {
    setCareFilter(filter)
    setCurrentPage(1)
    setSelectedIds(new Set())
  }

  function handleSearchChange(value: string) {
    setSearch(value)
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

  // Export covers every contact matching the active filters, not just the
  // page on screen, so it needs its own unpaginated fetch.
  async function handleExportAll() {
    const all = await fetchAllContacts({
      q: debouncedSearch.trim() || undefined,
      status: statusFilter,
      careState: careFilter === 'all' ? undefined : careFilter,
    })
    exportContacts(all, 'contacts')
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
    setStatusNote('')
    setPendingStage(stage)
  }

  function resetStageChange() {
    setPendingStage(null)
    setStatusNote('')
  }

  function handleConfirmStageChange() {
    if (!pendingStage || !statusNote.trim()) return

    batchUpdateStatus.mutate(
      { contactIds: [...selectedIds], stage: pendingStage, note: statusNote.trim() },
      {
        onSuccess: () => {
          setSelectedIds(new Set())
          resetStageChange()
        },
      },
    )
  }

  function handleAssign(memberId: string) {
    assignContacts.mutate(
      { contactIds: [...selectedIds], assignedMemberId: memberId },
      { onSuccess: () => setSelectedIds(new Set()) },
    )
  }

  const workspaceName = workspace?.name ?? 'your workspace'
  const evangelistId = currentMember?.id ?? user?.id

  return (
    <div className="p-4 md:p-6 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-bold text-2xl text-heading">
            Contacts
          </h1>
          {statsLoading ? (
            <Skeleton className="mt-1 h-3.5 w-56" />
          ) : (
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted)', marginTop: 2 }}>
              {`${allContacts.length} contact${allContacts.length !== 1 ? 's' : ''} in ${workspaceName} workspace`}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportAll}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold border transition-colors duration-150 hover:bg-muted"
            style={{ color: 'var(--color-body)', borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export</span>
          </button>
          {canCreate && (
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold border transition-colors duration-150 hover:bg-muted"
              style={{ color: 'var(--color-body)', borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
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
                  style={{ backgroundColor: 'var(--color-primary)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-primary)')}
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

      <ContactsStats stats={stats} isLoading={statsLoading} />

      <ContactsToolbar
        search={search}
        onSearchChange={handleSearchChange}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        stageCounts={stageCounts}
        careFilter={careFilter}
        onCareFilterChange={handleCareFilterChange}
        careCounts={{
          due: careSummary?.data.due ?? 0,
          overdue: careSummary?.data.overdue ?? 0,
        }}
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkDelete={() => setShowDeleteConfirm(true)}
        onExportSelected={handleExportSelected}
        onChangeStage={handleChangeStage}
        members={members}
        onAssign={handleAssign}
        isBulkDeleting={bulkDelete.isPending}
        isChangingStage={batchUpdateStatus.isPending}
        isAssigning={assignContacts.isPending}
        canUpdate={canUpdate}
        canDelete={canDelete}
        resultCount={totalItems}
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

      <Dialog open={pendingStage !== null} onOpenChange={(v) => !v && resetStageChange()}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add a note</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <div className="px-6 py-4 flex flex-col gap-3">
            <DialogDescription>
              Moving <strong>{selectedIds.size} contacts</strong> to{' '}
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
            <button
              onClick={resetStageChange}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              disabled={!statusNote.trim() || batchUpdateStatus.isPending}
              onClick={handleConfirmStageChange}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:opacity-90 transition-opacity duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {batchUpdateStatus.isPending ? 'Saving…' : 'Confirm change'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className={`transition-opacity duration-150 ${isRefetching ? 'opacity-60' : 'opacity-100'}`}>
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
      </div>

      {!isLoading && !isError && contacts.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  )
}

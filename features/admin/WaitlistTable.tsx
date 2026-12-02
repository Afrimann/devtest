'use client'

import { useState } from 'react'
import { Search, Users, UserPlus, Globe2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/error-state'
import Pagination from '@/components/ui/pagination'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue'
import { useWaitlist } from '@/lib/hooks/useAdmin'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import { AdminMetricCard, AdminPageHeader, AdminPanel } from './AdminUI'

const PAGE_SIZE = 20

export default function WaitlistTable() {
  const previewMode = useAdminPreview()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, isLoading, isFetching, isError, error } = useWaitlist({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
  })

  const contacts = data?.data ?? []
  const pagination = data?.pagination
  const totalItems = pagination?.total ?? 0
  const totalPages = pagination?.totalPages ?? 1
  const startIndex = (page - 1) * PAGE_SIZE
  const endIndex = startIndex + contacts.length
  const isRefetching = isFetching && !isLoading

  function handleSearchChange(value: string) {
    setSearch(value)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        eyebrow="Operations"
        title="Waitlist"
        description="Review interest from teams preparing to bring HarvestTrack to their community."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard
          icon={Users}
          label="Total signups"
          value={isLoading ? '—' : totalItems.toLocaleString()}
          detail="Across all regions"
        />
        <AdminMetricCard
          icon={UserPlus}
          label="New this month"
          value={previewMode ? '32' : '—'}
          detail={previewMode ? '8 more than last month' : 'Requires date aggregation'}
          trend={previewMode ? '+33.3%' : undefined}
        />
        <AdminMetricCard
          icon={Globe2}
          label="Countries represented"
          value={previewMode ? '18' : '—'}
          detail={previewMode ? 'Growing global interest' : 'Requires region aggregation'}
        />
      </div>

      <AdminPanel
        title="Waitlist signups"
        description={isLoading ? 'Loading signups…' : `${totalItems.toLocaleString()} signup${totalItems !== 1 ? 's' : ''}`}
        action={
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <Input
              aria-label="Search waitlist signups"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by name or email"
              className="pl-9"
            />
          </div>
        }
      >
        {isLoading ? (
          <WaitlistTableSkeleton />
        ) : isError ? (
          <ErrorState error={error} fallbackMessage="Failed to load the waitlist. Please refresh and try again." />
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-surface py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-muted">
              <Users size={26} className="text-success-text" />
            </div>
            <div>
              <p className="text-sm font-semibold text-heading">No waitlist signups found</p>
              {search && <p className="mt-1 text-sm text-muted-foreground">No results for &quot;{search}&quot;.</p>}
            </div>
          </div>
        ) : (
          <div className={`overflow-hidden rounded-xl border border-border-card transition-opacity duration-150 ${isRefetching ? 'opacity-60' : 'opacity-100'}`}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map((contact) => (
                <TableRow key={contact.id}>
                  <TableCell className="font-medium text-heading">{contact.fullName}</TableCell>
                  <TableCell className="text-muted-foreground">{contact.email}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {new Date(contact.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        )}

      {!isLoading && !isError && contacts.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={setPage}
          itemLabel="signups"
        />
      )}
      </AdminPanel>
    </div>
  )
}

function WaitlistTableSkeleton() {
  return (
    <div className="bg-surface rounded-2xl overflow-hidden border border-border-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 8 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-32" /></TableCell>
              <TableCell><Skeleton className="h-4 w-48" /></TableCell>
              <TableCell><Skeleton className="h-4 w-24" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

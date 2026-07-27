'use client'

import { useMemo, useState } from 'react'
import { BarChart2, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ErrorState } from '@/components/ui/error-state'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { useTeamAnalytics } from '@/lib/hooks/useAnalytics'
import { rangeFromPreset, type RangePreset } from '@/lib/utils/analytics-range'
import { initials } from '@/lib/utils'
import RangeSelect from './RangeSelect'

const METRIC_COLUMNS: { key: keyof TeamMetricsRow; label: string }[] = [
  { key: 'contactsCreated', label: 'Created' },
  { key: 'contactsViaQr', label: 'Via QR' },
  { key: 'contactsTotal', label: 'Total' },
  { key: 'statusMoved', label: 'Stage moves' },
  { key: 'contactsUpdated', label: 'Updated' },
  { key: 'contactsDeleted', label: 'Deleted' },
  { key: 'invitesCreated', label: 'Invites sent' },
  { key: 'invitesRevoked', label: 'Invites revoked' },
]

interface TeamMetricsRow {
  contactsCreated: number
  contactsViaQr: number
  contactsTotal: number
  statusMoved: number
  contactsUpdated: number
  contactsDeleted: number
  invitesCreated: number
  invitesRevoked: number
}

function TeamAnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4 shrink-0">
      <div className="h-56 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
      <div className="rounded-2xl border border-border-card overflow-hidden shrink-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3.5 border-b border-border-subtle last:border-b-0">
            <div className="h-9 w-9 rounded-full bg-surface-hover animate-pulse shrink-0" />
            <div className="h-3.5 w-32 rounded bg-surface-hover animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function TeamAnalyticsPage() {
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')
  // Memoized on rangePreset so the {from, to} object only changes when the
  // user picks a new preset, not on every render (rangeFromPreset() computes
  // a fresh timestamp on every call, which would otherwise refetch forever).
  const range = useMemo(() => rangeFromPreset(rangePreset), [rangePreset])
  const { data, isLoading, isError, error } = useTeamAnalytics(range)
  const members = useMemo(() => data?.data ?? [], [data])

  const chartData = useMemo(
    () =>
      [...members]
        .sort((a, b) => b.metrics.contactsCreated - a.metrics.contactsCreated)
        .slice(0, 8)
        .map((m) => ({ name: m.username || m.email.split('@')[0], contacts: m.metrics.contactsCreated })),
    [members],
  )

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shrink-0">
        <div>
          <h1 className="font-bold text-2xl text-heading">Team Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Contacts, stage moves, and invites per team member.
          </p>
        </div>
        <RangeSelect value={rangePreset} onChange={setRangePreset} />
      </div>

      {isLoading ? (
        <TeamAnalyticsSkeleton />
      ) : isError ? (
        <ErrorState error={error} fallbackMessage="Could not load team analytics." />
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border-card px-6 py-16 text-center shrink-0">
          <Users size={22} className="text-subtle" />
          <p className="text-sm text-muted-foreground">No team activity in this period.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl p-5 border border-border-card shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <BarChart2 size={16} className="text-primary" />
              <h3 className="font-bold text-heading" style={{ fontSize: 16 }}>
                Contacts created per member
              </h3>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="contacts" fill="#2E9E52" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border-card bg-surface overflow-hidden shrink-0">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border-subtle">
              <h3 className="font-bold text-heading" style={{ fontSize: 16 }}>
                Member breakdown
              </h3>
              <span className="text-xs text-muted-foreground shrink-0">
                {members.length} member{members.length !== 1 ? 's' : ''}
              </span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border-subtle bg-surface-hover hover:bg-surface-hover">
                  <TableHead className="h-11 min-w-[200px] text-left font-semibold text-xs tracking-wide text-subtle">
                    MEMBER
                  </TableHead>
                  {METRIC_COLUMNS.map((col) => (
                    <TableHead
                      key={col.key}
                      className="h-11 w-px px-4 text-right font-semibold text-xs tracking-wide text-subtle whitespace-nowrap"
                    >
                      {col.label.toUpperCase()}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => (
                  <TableRow key={m.userId} className="border-border-subtle">
                    <TableCell className="py-3 min-w-[200px]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarImage src={m.image ?? undefined} alt={m.username || m.email} />
                          <AvatarFallback className="text-xs">{initials(m.username || m.email)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium text-heading truncate">{m.username || m.email.split('@')[0]}</p>
                          {m.isOwner && <p className="text-xs text-subtle">Owner</p>}
                        </div>
                      </div>
                    </TableCell>
                    {METRIC_COLUMNS.map((col) => (
                      <TableCell
                        key={col.key}
                        className="py-3 w-px px-4 text-right tabular-nums text-body whitespace-nowrap"
                      >
                        {m.metrics[col.key].toLocaleString()}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  )
}

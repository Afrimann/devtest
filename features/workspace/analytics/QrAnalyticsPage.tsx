'use client'

import { useMemo, useState } from 'react'
import { QrCode } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ErrorState } from '@/components/ui/error-state'
import { useRecentContactsAnalytics, useTeamAnalytics } from '@/lib/hooks/useAnalytics'
import { RECENT_CONTACTS_MAX_LIMIT } from '@/lib/repositories/analytics.repository'
import { rangeFromPreset, type RangePreset } from '@/lib/utils/analytics-range'
import { timeAgo, initials } from '@/lib/utils'
import RangeSelect from './RangeSelect'

function QrAnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4 shrink-0">
      <div className="grid grid-cols-2 gap-4 shrink-0">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl border border-border-card bg-surface-hover animate-pulse" />
        ))}
      </div>
      <div className="h-56 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
    </div>
  )
}

export default function QrAnalyticsPage() {
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')
  const range = useMemo(() => rangeFromPreset(rangePreset), [rangePreset])
  const team = useTeamAnalytics(range)
  const recent = useRecentContactsAnalytics(RECENT_CONTACTS_MAX_LIMIT)

  const members = useMemo(() => team.data?.data ?? [], [team.data])
  const qrContacts = useMemo(() => (recent.data?.data ?? []).filter((c) => c.viaQr), [recent.data])

  const totals = useMemo(
    () =>
      members.reduce(
        (acc, m) => ({
          viaQr: acc.viaQr + m.metrics.contactsViaQr,
          created: acc.created + m.metrics.contactsCreated,
        }),
        { viaQr: 0, created: 0 },
      ),
    [members],
  )
  const qrSharePercent = totals.created > 0 ? Math.round((totals.viaQr / totals.created) * 100) : 0

  const chartData = useMemo(
    () =>
      [...members]
        .sort((a, b) => b.metrics.contactsViaQr - a.metrics.contactsViaQr)
        .slice(0, 8)
        .map((m) => ({ name: m.username || m.email.split('@')[0], scans: m.metrics.contactsViaQr })),
    [members],
  )

  const isLoading = team.isLoading || recent.isLoading
  const isError = team.isError || recent.isError

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shrink-0">
        <div>
          <h1 className="font-bold text-2xl text-heading">QR Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Contacts captured via QR code, by member and over time.
          </p>
        </div>
        <RangeSelect value={rangePreset} onChange={setRangePreset} />
      </div>

      {isLoading ? (
        <QrAnalyticsSkeleton />
      ) : isError ? (
        <ErrorState error={team.error ?? recent.error} fallbackMessage="Could not load QR analytics." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="bg-white rounded-2xl p-5 border border-border-card">
              <p className="text-sm text-muted-foreground">Contacts via QR</p>
              <p className="font-bold text-2xl text-heading mt-1">{totals.viaQr.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-border-card">
              <p className="text-sm text-muted-foreground">Share of all contacts</p>
              <p className="font-bold text-2xl text-heading mt-1">{qrSharePercent}%</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-border-card shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <QrCode size={16} className="text-primary" />
              <h3 className="font-bold text-heading" style={{ fontSize: 16 }}>
                QR contacts per member
              </h3>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="scans" fill="#2E9E52" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border-card overflow-hidden bg-surface shrink-0">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border-subtle">
              <h3 className="font-bold text-heading" style={{ fontSize: 16 }}>Recent QR contacts</h3>
              {qrContacts.length > 0 && (
                <span className="text-xs text-muted-foreground shrink-0">
                  Showing {Math.min(qrContacts.length, 10)} of {qrContacts.length}
                </span>
              )}
            </div>
            {qrContacts.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <QrCode size={22} className="text-subtle" />
                <p className="text-sm text-muted-foreground">No QR contacts yet.</p>
              </div>
            ) : (
              qrContacts.slice(0, 10).map((c) => {
                const name = [c.firstName, c.lastName].filter(Boolean).join(' ')
                return (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-border-subtle last:border-b-0"
                  >
                    <div
                      className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
                      style={{ width: 36, height: 36, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary)' }}
                    >
                      {initials(c.firstName, c.lastName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate text-heading">{name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {c.assignedMember ? `Assigned to ${c.assignedMember.username || c.assignedMember.email}` : 'Unassigned'}
                      </p>
                    </div>
                    <p className="text-sm text-subtle shrink-0">{timeAgo(c.createdAt)}</p>
                  </div>
                )
              })
            )}
          </div>
        </>
      )}
    </div>
  )
}

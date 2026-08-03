'use client'

import { useMemo, useState } from 'react'
import { QrCode } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ErrorState } from '@/components/ui/error-state'
import {
  useRecentContactsAnalytics,
  useSegmentedAnalyticsSummary,
  useTeamAnalytics,
} from '@/lib/hooks/useAnalytics'
import { useContactInvites } from '@/lib/hooks/useContactInvite'
import { RECENT_CONTACTS_MAX_LIMIT } from '@/lib/repositories/analytics.repository'
import { rangeFromPreset, type RangePreset } from '@/lib/utils/analytics-range'
import { memberDisplayName } from '@/lib/utils/analytics-team'
import { qrSubmissionSeriesByDay } from '@/lib/utils/analytics-series'
import { AXIS_TICK, AXIS_TICK_LABEL, CHART_COLORS } from '@/lib/constants/chart'
import { timeAgo, initials } from '@/lib/utils'
import RangeSelect from './RangeSelect'

interface StatCard {
  label: string
  value: string
  hint: string
}

function QrAnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4 shrink-0">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl border border-border-card bg-surface-hover animate-pulse" />
        ))}
      </div>
      <div className="h-56 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
      <div className="h-56 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
    </div>
  )
}

export default function QrAnalyticsPage() {
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')
  const range = useMemo(() => rangeFromPreset(rangePreset), [rangePreset])
  const team = useTeamAnalytics(range)
  const recent = useRecentContactsAnalytics(RECENT_CONTACTS_MAX_LIMIT)
  const invites = useContactInvites()
  // Only the QR-submission counts are read from this endpoint; see the
  // cross-check note in lib/utils/analytics-series.ts for why contact-creation
  // counts are not.
  const submissions = useSegmentedAnalyticsSummary(range, 'daily')

  const members = useMemo(() => team.data?.data ?? [], [team.data])
  const qrContacts = useMemo(() => (recent.data?.data ?? []).filter((c) => c.viaQr), [recent.data])
  const inviteList = useMemo(() => invites.data?.data ?? [], [invites.data])

  const totals = useMemo(
    () =>
      members.reduce(
        (acc, m) => ({
          viaQr: acc.viaQr + m.metrics.contactsViaQr,
          created: acc.created + m.metrics.contactsTotal,
        }),
        { viaQr: 0, created: 0 },
      ),
    [members],
  )
  const qrSharePercent = totals.created > 0 ? Math.round((totals.viaQr / totals.created) * 100) : 0

  // usedCount is the real submission counter the backend keeps per QR code —
  // the closest thing the API has to a "scan", since no scan event is tracked.
  const inviteTotals = useMemo(
    () =>
      inviteList.reduce(
        (acc, invite) => ({
          codes: acc.codes + 1,
          uses: acc.uses + invite.usedCount,
          active: acc.active + (invite.status && new Date(invite.expires) > new Date() ? 1 : 0),
        }),
        { codes: 0, uses: 0, active: 0 },
      ),
    [inviteList],
  )

  const memberChartData = useMemo(
    () =>
      [...members]
        .sort((a, b) => b.metrics.contactsViaQr - a.metrics.contactsViaQr)
        .slice(0, 8)
        .map((m) => ({ name: memberDisplayName(m), scans: m.metrics.contactsViaQr })),
    [members],
  )

  const submissionSeries = useMemo(() => qrSubmissionSeriesByDay(submissions.data), [submissions.data])
  const hasSubmissionActivity = submissionSeries.some((point) => point.submissions > 0)

  const statCards: StatCard[] = [
    {
      label: 'QR codes created',
      value: inviteTotals.codes.toLocaleString(),
      hint: `${inviteTotals.active} still active`,
    },
    {
      label: 'Submissions via QR',
      value: inviteTotals.uses.toLocaleString(),
      hint: 'All time, across every code',
    },
    {
      label: 'Contacts via QR',
      value: totals.viaQr.toLocaleString(),
      hint: `of ${totals.created} in this period`,
    },
    {
      label: 'Share of all contacts',
      value: `${qrSharePercent}%`,
      hint: 'Captured by QR rather than manually',
    },
  ]

  const isLoading = team.isLoading || recent.isLoading || invites.isLoading
  const isError = team.isError || recent.isError || invites.isError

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
        <ErrorState
          error={team.error ?? recent.error ?? invites.error}
          fallbackMessage="Could not load QR analytics."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
            {statCards.map((card) => (
              <div key={card.label} className="bg-surface rounded-2xl p-5 border border-border-card">
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="font-bold text-2xl text-heading mt-1">{card.value}</p>
                <p className="text-sm text-subtle mt-0.5">{card.hint}</p>
              </div>
            ))}
          </div>

          <div className="bg-surface rounded-2xl p-5 border border-border-card shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <QrCode size={16} className="text-primary" />
              <h3 className="font-bold text-heading text-lg">QR submissions over time</h3>
            </div>
            {submissions.isLoading ? (
              <div className="h-[220px] rounded-2xl bg-surface-hover animate-pulse" />
            ) : submissions.isError ? (
              <ErrorState
                error={submissions.error}
                fallbackMessage="Could not load QR submissions over time."
                className="border-none py-10"
              />
            ) : !hasSubmissionActivity ? (
              <div className="flex h-[220px] flex-col items-center justify-center gap-2 text-center">
                <QrCode size={22} className="text-subtle" />
                <p className="text-sm text-muted-foreground">No QR submissions in this period.</p>
              </div>
            ) : (
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={submissionSeries} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="qrSubmissionsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                      minTickGap={24}
                    />
                    <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip cursor={{ stroke: CHART_COLORS.grid, strokeWidth: 1 }} />
                    <Area
                      type="monotone"
                      dataKey="submissions"
                      stroke={CHART_COLORS.primaryStroke}
                      strokeWidth={2}
                      fill="url(#qrSubmissionsGrad)"
                      dot={false}
                      activeDot={{ r: 4, fill: CHART_COLORS.primaryStroke }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="bg-surface rounded-2xl p-5 border border-border-card shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <QrCode size={16} className="text-primary" />
              <h3 className="font-bold text-heading text-lg">QR contacts per member</h3>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={memberChartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="name" tick={AXIS_TICK_LABEL} tickLine={false} axisLine={false} />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="scans" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border-card overflow-hidden bg-surface shrink-0">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border-subtle">
              <h3 className="font-bold text-heading text-lg">Recent QR contacts</h3>
              {qrContacts.length > 0 && (
                <span className="text-sm text-muted-foreground shrink-0">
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
                      style={{
                        width: 36,
                        height: 36,
                        backgroundColor: 'var(--color-success-muted)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      {initials(c.firstName, c.lastName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate text-heading">{name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {c.assignedMember
                          ? `Assigned to ${memberDisplayName(c.assignedMember)}`
                          : 'Unassigned'}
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

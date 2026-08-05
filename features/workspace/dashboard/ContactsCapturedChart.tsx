'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowUpRight, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ErrorState } from '@/components/ui/error-state'
import { useRecentContactsAnalytics } from '@/lib/hooks/useAnalytics'
import { RECENT_CONTACTS_MAX_LIMIT } from '@/lib/repositories/analytics.repository'
import { last30Days } from '@/lib/utils/analytics-range'
import { contactSeriesByDay } from '@/lib/utils/analytics-series'
import { AXIS_TICK, CHART_COLORS } from '@/lib/constants/chart'

const CHART_HEIGHT = 200

interface TooltipEntry {
  value: number
  dataKey: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const total = payload.find((p) => p.dataKey === 'total')?.value ?? 0
  const viaQr = payload.find((p) => p.dataKey === 'viaQr')?.value ?? 0
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3 shadow-md">
      <p className="mb-1 font-semibold text-sm text-heading">{label}</p>
      <p className="text-sm text-heading">
        Contacts: <span className="font-semibold">{total}</span>
      </p>
      <p className="text-sm" style={{ color: CHART_COLORS.accent }}>
        Via QR: <span className="font-semibold">{viaQr}</span>
      </p>
    </div>
  )
}

function ChartSkeleton() {
  return <div className="rounded-2xl bg-surface-hover animate-pulse" style={{ height: CHART_HEIGHT }} />
}

export default function ContactsCapturedChart() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  // Memoized so the {from, to} object — and the query keys derived from it —
  // stay stable across renders; last30Days() builds a fresh one each call.
  const range = useMemo(() => last30Days(), [])
  const { data, isLoading, isError, error } = useRecentContactsAnalytics(RECENT_CONTACTS_MAX_LIMIT)

  const contacts = useMemo(() => data?.data ?? [], [data])
  const series = useMemo(
    () => contactSeriesByDay(contacts, range.from!, range.to!),
    [contacts, range],
  )
  const hasActivity = series.some((point) => point.total > 0)
  // The endpoint caps at 50 rows, so a workspace past that ceiling is seeing a
  // partial window rather than the full 30 days. Say so instead of implying
  // the chart is complete.
  const isCapped = contacts.length >= RECENT_CONTACTS_MAX_LIMIT

  return (
    <div className="bg-surface rounded-2xl p-5 flex flex-col border border-border-card">
      <div className="flex items-start justify-between mb-1 gap-3">
        <div className="min-w-0">
          <h3 className="font-bold text-lg text-heading">Contacts captured</h3>
          <p className="text-sm text-subtle">
            {isCapped ? `Most recent ${RECENT_CONTACTS_MAX_LIMIT} contacts` : 'Last 30 days'}
          </p>
        </div>
        <Link
          href={`/${workspaceId}/qr-analytics`}
          className="flex items-center gap-1 font-semibold text-sm text-primary-dark hover:text-primary transition-colors duration-150 shrink-0"
        >
          View report <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="mt-3">
        {isLoading ? (
          <ChartSkeleton />
        ) : isError ? (
          <ErrorState error={error} fallbackMessage="Could not load contact activity." className="border-none py-10" />
        ) : !hasActivity ? (
          <div
            className="flex flex-col items-center justify-center gap-2 text-center"
            style={{ height: CHART_HEIGHT }}
          >
            <Users size={22} className="text-subtle" />
            <p className="text-sm text-muted-foreground">No contacts captured in the last 30 days.</p>
          </div>
        ) : (
          <div style={{ height: CHART_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="viaQrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.accent} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={CHART_COLORS.accent} stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="date" tick={AXIS_TICK} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
                {/* No fixed domain: the old hardcoded [0, 100] was scaled to
                    mock data and would clip real values. */}
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: CHART_COLORS.grid, strokeWidth: 1 }} />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke={CHART_COLORS.primaryStroke}
                  strokeWidth={2}
                  fill="url(#totalGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: CHART_COLORS.primaryStroke }}
                />
                <Area
                  type="monotone"
                  dataKey="viaQr"
                  stroke={CHART_COLORS.accent}
                  strokeWidth={2}
                  fill="url(#viaQrGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: CHART_COLORS.accent }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

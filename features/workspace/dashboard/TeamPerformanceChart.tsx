'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowUpRight, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ErrorState } from '@/components/ui/error-state'
import { useTeamAnalytics } from '@/lib/hooks/useAnalytics'
import { last30Days } from '@/lib/utils/analytics-range'
import { topMembersByContactsCreated } from '@/lib/utils/analytics-team'
import { AXIS_TICK, AXIS_TICK_LABEL, CHART_COLORS } from '@/lib/constants/chart'

const CHART_HEIGHT = 200

function TeamPerformanceSkeleton() {
  return (
    <div className="rounded-2xl bg-surface-hover animate-pulse" style={{ height: CHART_HEIGHT }} />
  )
}

export default function TeamPerformanceChart() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  // Memoized so the {from, to} object — and therefore the query key — stays
  // stable across renders; last30Days() builds a fresh one on every call.
  const range = useMemo(() => last30Days(), [])
  const { data, isLoading, isError, error } = useTeamAnalytics(range)

  const chartData = useMemo(
    () => topMembersByContactsCreated(data?.data ?? [], 8),
    [data],
  )
  const hasActivity = chartData.some((d) => d.contacts > 0)

  return (
    <div className="bg-surface rounded-2xl p-5 md:flex flex-col hidden border border-border-card">
      <div className="flex items-start justify-between mb-1">
        <div>
          <h3 className="font-bold text-lg text-heading">Team performance</h3>
          <p className="text-sm text-subtle">Contacts created · last 30 days</p>
        </div>
        <Link
          href={`/${workspaceId}/team-analytics`}
          className="flex items-center gap-1 font-semibold text-sm text-heading hover:text-primary transition-colors duration-150 shrink-0"
        >
          All teams <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="mt-3">
        {isLoading ? (
          <TeamPerformanceSkeleton />
        ) : isError ? (
          <ErrorState error={error} fallbackMessage="Could not load team performance." className="border-none py-10" />
        ) : !hasActivity ? (
          <div
            className="flex flex-col items-center justify-center gap-2 text-center"
            style={{ height: CHART_HEIGHT }}
          >
            <Users size={22} className="text-subtle" />
            <p className="text-sm text-muted-foreground">No team activity in the last 30 days.</p>
          </div>
        ) : (
          <div style={{ height: CHART_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }} barCategoryGap="35%">
                <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="name" tick={AXIS_TICK_LABEL} tickLine={false} axisLine={false} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                <Bar dataKey="contacts" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

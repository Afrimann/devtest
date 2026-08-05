'use client'

import { useMemo, useState } from 'react'
import { GitBranch } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ErrorState } from '@/components/ui/error-state'
import { useRecentContactsAnalytics, useTeamAnalytics } from '@/lib/hooks/useAnalytics'
import { RECENT_CONTACTS_MAX_LIMIT } from '@/lib/repositories/analytics.repository'
import { rangeFromPreset, type RangePreset } from '@/lib/utils/analytics-range'
import { STATUS_TO_STAGE, type ContactStage, type ContactStatus } from '@/lib/types/contact.types'
import { AXIS_TICK, CHART_COLORS } from '@/lib/constants/chart'
import RangeSelect from './RangeSelect'

const STAGE_ORDER: ContactStage[] = ['New Contact', 'Contacted', 'Interested', 'Discipleship', 'Joined Church']

function PipelineAnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4 shrink-0">
      <div className="h-24 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
      <div className="h-56 rounded-2xl border border-border-card bg-surface-hover animate-pulse shrink-0" />
    </div>
  )
}

export default function PipelineAnalyticsPage() {
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')
  const range = useMemo(() => rangeFromPreset(rangePreset), [rangePreset])
  const team = useTeamAnalytics(range)
  const recent = useRecentContactsAnalytics(RECENT_CONTACTS_MAX_LIMIT)

  const contacts = useMemo(() => recent.data?.data ?? [], [recent.data])
  const members = useMemo(() => team.data?.data ?? [], [team.data])

  const totalStageMoves = useMemo(
    () => members.reduce((sum, m) => sum + m.metrics.statusMoved, 0),
    [members],
  )

  const stageCounts = useMemo(() => {
    const counts = new Map<ContactStage, number>(STAGE_ORDER.map((s) => [s, 0]))
    for (const c of contacts) {
      const stage = STATUS_TO_STAGE[c.status as ContactStatus]
      if (stage) counts.set(stage, (counts.get(stage) ?? 0) + 1)
    }
    return STAGE_ORDER.map((stage) => ({ stage, count: counts.get(stage) ?? 0 }))
  }, [contacts])

  const isLoading = team.isLoading || recent.isLoading
  const isError = team.isError || recent.isError

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shrink-0">
        <div>
          <h1 className="font-bold text-2xl text-heading">Pipeline Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Where recent contacts sit in the discipleship pipeline.
          </p>
        </div>
        <RangeSelect value={rangePreset} onChange={setRangePreset} />
      </div>

      {isLoading ? (
        <PipelineAnalyticsSkeleton />
      ) : isError ? (
        <ErrorState error={team.error ?? recent.error} fallbackMessage="Could not load pipeline analytics." />
      ) : (
        <>
          <div className="bg-white rounded-2xl p-5 border border-border-card shrink-0">
            <p className="text-sm text-muted-foreground">Stage moves in this period</p>
            <p className="font-bold text-2xl text-heading mt-1">{totalStageMoves.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-border-card shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <GitBranch size={16} className="text-primary" />
              <h3 className="font-bold text-heading" style={{ fontSize: 'var(--font-size-lg)' }}>
                Contacts by stage
              </h3>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageCounts} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="stage" tick={AXIS_TICK} tickLine={false} axisLine={false} />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="count" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, TrendingUp, Award, UserCheck } from 'lucide-react'
import { useContacts } from '@/lib/hooks/useContacts'
import { AXIS_TICK, CHART_COLORS } from '@/lib/constants/chart'
import type { Event } from '@/lib/types/event.types'

interface EventReportProps {
  event: Event
}

// NOTE: the breakdowns below are computed client-side from the event's
// contacts — there is no backend analytics endpoint for this yet. The
// contacts themselves come from the list endpoint's `eventId` filter.
export default function EventReport({ event }: EventReportProps) {
  const { data } = useContacts({ eventId: event.id })

  const linkedContacts = useMemo(() => data?.data ?? [], [data])

  const stageBreakdown = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of linkedContacts) {
      const stage = c.stage ?? 'New Contact'
      counts.set(stage, (counts.get(stage) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([stage, count]) => ({ stage, count }))
  }, [linkedContacts])

  const missionaryBreakdown = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of linkedContacts) {
      const name = c.evangelist ?? 'Unassigned'
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [linkedContacts])

  const followUpRate = linkedContacts.length
    ? Math.round((linkedContacts.filter((c) => c.stage !== 'New Contact').length / linkedContacts.length) * 100)
    : 0

  const rsvpCount = event.subscriptionCount ?? 0

  return (
    <div className="rounded-2xl border border-border-card bg-white p-5 sm:p-6 flex flex-col gap-5">
      <p className="text-sm font-bold uppercase tracking-widest text-subtle">Report</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-primary/10 p-4 flex items-center gap-3">
          <UserCheck size={18} className="text-primary shrink-0" />
          <div>
            <p className="text-lg font-bold text-heading">{rsvpCount}</p>
            <p className="text-sm text-muted-foreground">
              {rsvpCount === 1 ? 'RSVP' : 'RSVPs'}
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-success-muted p-4 flex items-center gap-3">
          <Users size={18} className="text-success-text shrink-0" />
          <div>
            <p className="text-lg font-bold text-heading">{linkedContacts.length}</p>
            <p className="text-sm text-muted-foreground">Contacts captured</p>
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted p-4 flex items-center gap-3">
          <TrendingUp size={18} className="text-subtle shrink-0" />
          <div>
            <p className="text-lg font-bold text-heading">{followUpRate}%</p>
            <p className="text-sm text-muted-foreground">Follow-up completion</p>
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted p-4 flex items-center gap-3">
          <Award size={18} className="text-subtle shrink-0" />
          <div>
            <p className="text-lg font-bold text-heading truncate">{missionaryBreakdown[0]?.name ?? '—'}</p>
            <p className="text-sm text-muted-foreground">Top contributor</p>
          </div>
        </div>
      </div>

      {linkedContacts.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          No contacts linked to this event yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-2">Pipeline breakdown</p>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageBreakdown} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="stage" tick={{ ...AXIS_TICK, fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="count" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-2">Missionary contribution</p>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={missionaryBreakdown} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke={CHART_COLORS.grid} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ ...AXIS_TICK, fontSize: 10 }} tickLine={false} axisLine={false} width={80} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="count" fill={CHART_COLORS.warm} radius={[0, 4, 4, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

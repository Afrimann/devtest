'use client'

import {
  Activity,
  Building2,
  ContactRound,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ADMIN_PREVIEW_ACTIVITY,
  ADMIN_PREVIEW_GROWTH,
  ADMIN_PREVIEW_METRICS,
  ADMIN_PREVIEW_SERVICES,
} from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
  AdminBadge,
} from './AdminUI'

const METRIC_ICONS = [Building2, Users, ContactRound, Activity]
const METRIC_KEYS = ['workspaces', 'users', 'contacts', 'waitlist'] as const
const METRIC_LABELS = ['Workspaces', 'Platform users', 'Contacts captured', 'Waitlist signups']

export default function AdminDashboardPage() {
  const previewMode = useAdminPreview()

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Platform overview"
        title="Good morning, Admin"
        description="A clear view of workspace growth, engagement, and platform operations."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {METRIC_KEYS.map((key, index) => {
          const metric = previewMode ? ADMIN_PREVIEW_METRICS[key] : undefined
          return (
            <AdminMetricCard
              key={key}
              icon={METRIC_ICONS[index]}
              label={METRIC_LABELS[index]}
              value={metric?.value ?? '—'}
              detail={metric?.detail ?? 'Live data not connected'}
              trend={metric?.delta}
            />
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
        <AdminPanel
          title="Platform growth"
          description="New workspaces and user accounts over the last 12 months."
          action={
            <span className="rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-muted-foreground">
              Last 12 months
            </span>
          }
        >
          <div className="h-64" aria-label="Platform growth chart">
            {previewMode ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_PREVIEW_GROWTH} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="workspaceGrowth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: 'var(--color-border)',
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    name="Users"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    fill="url(#workspaceGrowth)"
                  />
                  <Area
                    type="monotone"
                    dataKey="workspaces"
                    name="Workspaces"
                    stroke="var(--color-primary-bright)"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted-foreground">
            <ChartLegend color="bg-primary" label="Users" />
            <ChartLegend color="bg-primary-bright" label="Workspaces" />
          </div>
        </AdminPanel>

        <AdminPanel
          title="Service status"
          description="Current health of critical platform services."
          action={
            <AdminBadge tone={previewMode ? 'warning' : 'neutral'}>
              {previewMode ? '1 service needs attention' : 'No live health data'}
            </AdminBadge>
          }
        >
          <div className="flex flex-col divide-y divide-border-subtle">
            {(previewMode ? ADMIN_PREVIEW_SERVICES : []).map((service) => (
              <div key={service.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-heading">{service.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{service.detail}</p>
                </div>
                <AdminBadge tone={service.status === 'Operational' ? 'success' : 'warning'}>
                  {service.status}
                </AdminBadge>
              </div>
            ))}
            {!previewMode && <ChartEmptyState />}
          </div>
        </AdminPanel>
      </div>

      <AdminPanel
        title="Recent activity"
        description="The latest important changes across the platform."
      >
        {previewMode ? (
          <div className="flex flex-col divide-y divide-border-subtle">
            {ADMIN_PREVIEW_ACTIVITY.map((activity) => (
              <div key={activity.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-body">
                  <span className="font-semibold text-heading">{activity.actor}</span>{' '}
                  {activity.action}{' '}
                  <span className="font-semibold text-heading">{activity.target}</span>
                </p>
                <span className="shrink-0 text-sm text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        ) : (
          <ChartEmptyState />
        )}
      </AdminPanel>
    </div>
  )
}

function ChartEmptyState() {
  return (
    <div className="flex h-full min-h-32 items-center justify-center rounded-xl bg-surface-muted px-4 text-center text-sm text-muted-foreground">
      Platform data will appear here when the admin API is connected.
    </div>
  )
}

function ChartLegend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}

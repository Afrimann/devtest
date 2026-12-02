'use client'

import { useState } from 'react'
import { Activity, Building2, ContactRound, Users } from 'lucide-react'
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
import {
  ADMIN_PREVIEW_CONTACT_SOURCES,
  ADMIN_PREVIEW_GROWTH,
  ADMIN_PREVIEW_METRICS,
  ADMIN_PREVIEW_TOP_WORKSPACES,
} from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const RANGE_OPTIONS = [
  { value: '12', label: 'Last 12 months' },
  { value: '6', label: 'Last 6 months' },
  { value: '3', label: 'Last 3 months' },
]

export default function AdminAnalyticsPage() {
  const previewMode = useAdminPreview()
  const [range, setRange] = useState('12')
  const metrics = previewMode ? ADMIN_PREVIEW_METRICS : undefined
  const growth = previewMode
    ? ADMIN_PREVIEW_GROWTH.slice(-Number(range))
    : []

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Platform"
        title="Analytics"
        description="Measure adoption, engagement, and outreach outcomes across the platform."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard icon={Building2} label="Workspaces" value={metrics?.workspaces.value ?? '—'} detail="Active on the platform" trend={metrics?.workspaces.delta} />
        <AdminMetricCard icon={Users} label="Users" value={metrics?.users.value ?? '—'} detail="Across all workspaces" trend={metrics?.users.delta} />
        <AdminMetricCard icon={ContactRound} label="Contact records" value={metrics?.contacts.value ?? '—'} detail="Captured to date" trend={metrics?.contacts.delta} />
        <AdminMetricCard icon={Activity} label="Follow-up completion" value={previewMode ? '76.4%' : '—'} detail="Tasks completed on time" trend={previewMode ? '+4.2%' : undefined} />
      </div>

      <AdminPanel
        title="Adoption over time"
        description="Workspace and user growth."
        action={
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger aria-label="Select analytics range" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        <div className="h-72">
          {previewMode ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growth} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: 'var(--color-border)', fontSize: 12 }} />
                <Area type="monotone" dataKey="users" name="Users" stroke="var(--color-primary)" strokeWidth={2} fill="url(#analyticsUsers)" />
                <Area type="monotone" dataKey="workspaces" name="Workspaces" stroke="var(--color-primary-bright)" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState />
          )}
        </div>
      </AdminPanel>

      <div className="grid gap-4 xl:grid-cols-2">
        <AdminPanel
          title="Most active workspaces"
          description="Contact capture volume in the current period."
        >
          <div className="h-64">
            {previewMode ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_PREVIEW_TOP_WORKSPACES} layout="vertical" margin={{ top: 4, right: 12, left: 16, bottom: 0 }}>
                  <CartesianGrid stroke="var(--color-border-subtle)" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} width={82} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: 'var(--color-border)', fontSize: 12 }} />
                  <Bar dataKey="contacts" name="Contacts" fill="var(--color-primary)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
        </AdminPanel>

        <AdminPanel
          title="Capture source mix"
          description="Share of new contacts by how they entered a workspace."
        >
          {previewMode ? (
            <div className="flex flex-col gap-5">
              {ADMIN_PREVIEW_CONTACT_SOURCES.map((source) => (
                <div key={source.name}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-body">{source.name}</span>
                    <span className="font-semibold text-heading">{source.value}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${source.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ChartEmptyState />
          )}
        </AdminPanel>
      </div>
    </div>
  )
}

function ChartEmptyState() {
  return (
    <div className="flex h-full min-h-40 items-center justify-center rounded-xl bg-surface-muted px-4 text-center text-sm text-muted-foreground">
      Analytics will appear here when the admin API is connected.
    </div>
  )
}

'use client'

import { ContactRound, QrCode, UserPlus } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import {
  ADMIN_PREVIEW_CONTACT_SOURCES,
  ADMIN_PREVIEW_CONTACT_TREND,
  ADMIN_PREVIEW_PIPELINE,
} from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

const SOURCE_COLORS = [
  'var(--color-primary)',
  'var(--color-primary-bright)',
  'var(--color-warning-text)',
  'var(--color-subtle)',
]

export default function AdminContactsPage() {
  const previewMode = useAdminPreview()

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Platform"
        title="Contact activity"
        description="Track platform-wide capture, source mix, and follow-up outcomes."
      />
      <AdminPreviewDataNotice />

      <div className="rounded-xl border border-primary/15 bg-success-muted px-4 py-3 text-sm text-success-text">
        This view is aggregated across workspaces. Individual contact records remain private to each workspace.
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard icon={ContactRound} label="Contacts captured" value={previewMode ? '126,840' : '—'} detail="Across all workspaces" trend={previewMode ? '+18.2%' : undefined} />
        <AdminMetricCard icon={QrCode} label="QR captures" value={previewMode ? '73,567' : '—'} detail="58% of all captures" />
        <AdminMetricCard icon={UserPlus} label="Added this month" value={previewMode ? '12,408' : '—'} detail="New platform records" trend={previewMode ? '+9.6%' : undefined} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <AdminPanel
          title="Capture trend"
          description="Monthly contact records created across the platform."
        >
          <div className="h-64">
            {previewMode ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_PREVIEW_CONTACT_TREND} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="contactTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: 'var(--color-border)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="total" name="All captures" stroke="var(--color-primary)" strokeWidth={2} fill="url(#contactTrend)" />
                  <Area type="monotone" dataKey="qr" name="QR captures" stroke="var(--color-primary-bright)" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
        </AdminPanel>

        <AdminPanel
          title="Capture sources"
          description="Share of new contact records by source."
        >
          {previewMode ? (
            <div className="grid items-center gap-3 sm:grid-cols-[1fr_1fr] xl:grid-cols-1 2xl:grid-cols-[1fr_1fr]">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ADMIN_PREVIEW_CONTACT_SOURCES}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {ADMIN_PREVIEW_CONTACT_SOURCES.map((source, index) => (
                        <Cell key={source.name} fill={SOURCE_COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-3">
                {ADMIN_PREVIEW_CONTACT_SOURCES.map((source, index) => (
                  <div key={source.name} className="flex items-center justify-between gap-3 text-sm">
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SOURCE_COLORS[index] }} />
                      {source.name}
                    </span>
                    <span className="font-semibold text-heading">{source.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ChartEmptyState />
          )}
        </AdminPanel>
      </div>

      <AdminPanel
        title="Pipeline distribution"
        description="Aggregated progress through workspace follow-up stages."
      >
        {previewMode ? (
          <div className="flex flex-col gap-4">
            {ADMIN_PREVIEW_PIPELINE.map((stage) => (
              <div key={stage.stage} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3">
                <span className="text-sm text-body">{stage.stage}</span>
                <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${stage.share}%` }} />
                </div>
                <span className="w-24 text-right text-sm font-medium text-heading">
                  {stage.count.toLocaleString()} <span className="text-muted-foreground">({stage.share}%)</span>
                </span>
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
    <div className="flex h-full min-h-40 items-center justify-center rounded-xl bg-surface-muted px-4 text-center text-sm text-muted-foreground">
      Aggregated analytics will appear here when the admin API is connected.
    </div>
  )
}

'use client'

import { Activity, AlertTriangle, CheckCircle2, Clock3 } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import {
  ADMIN_PREVIEW_INCIDENTS,
  ADMIN_PREVIEW_LATENCY,
  ADMIN_PREVIEW_SERVICES,
} from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

export default function AdminSystemHealthPage() {
  const previewMode = useAdminPreview()
  const operationalCount = ADMIN_PREVIEW_SERVICES.filter((service) => service.status === 'Operational').length
  const degradedCount = ADMIN_PREVIEW_SERVICES.length - operationalCount

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operations"
        title="System health"
        description="Monitor service availability, latency, and recent operational incidents."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard icon={Activity} label="Service availability" value={previewMode ? '99.96%' : '—'} detail="Rolling 30-day uptime" />
        <AdminMetricCard icon={Clock3} label="API response time" value={previewMode ? '82 ms' : '—'} detail="Average over 5 minutes" />
        <AdminMetricCard icon={CheckCircle2} label="Operational services" value={previewMode ? String(operationalCount) : '—'} detail={`of ${ADMIN_PREVIEW_SERVICES.length} monitored`} />
        <AdminMetricCard icon={AlertTriangle} label="Active incidents" value={previewMode ? String(degradedCount) : '—'} detail="Requires monitoring" />
      </div>

      {previewMode && degradedCount > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-warning-text/20 bg-warning-muted px-4 py-3 text-warning-text">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">One service needs attention</p>
            <p className="mt-0.5 text-sm">Email delivery is slower than usual. The rest of the platform is operating normally.</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
        <AdminPanel
          title="Service status"
          description="Health checks from monitored platform services."
          action={
            <AdminBadge tone={previewMode && degradedCount ? 'warning' : 'success'}>
              {previewMode ? `${operationalCount} operational · ${degradedCount} degraded` : 'Waiting for live checks'}
            </AdminBadge>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {(previewMode ? ADMIN_PREVIEW_SERVICES : []).map((service) => (
              <div key={service.name} className="rounded-xl border border-border-subtle bg-surface-muted p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-heading">{service.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{service.detail}</p>
                  </div>
                  <span className={`mt-1 h-2.5 w-2.5 rounded-full ${service.status === 'Operational' ? 'bg-primary' : 'bg-warning-text'}`} />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <AdminBadge tone={service.status === 'Operational' ? 'success' : 'warning'}>{service.status}</AdminBadge>
                  <span className="text-sm font-semibold text-heading">{service.latency}</span>
                </div>
              </div>
            ))}
            {!previewMode && <HealthEmptyState />}
          </div>
        </AdminPanel>

        <AdminPanel
          title="Response time"
          description="API and database latency over the last hour."
        >
          <div className="h-64">
            {previewMode ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_PREVIEW_LATENCY} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="var(--color-border-subtle)" vertical={false} />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: 'var(--color-border)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="api" name="API (ms)" stroke="var(--color-primary)" fill="var(--color-success-muted)" strokeWidth={2} />
                  <Area type="monotone" dataKey="database" name="Database (ms)" stroke="var(--color-primary-bright)" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <HealthEmptyState />
            )}
          </div>
        </AdminPanel>
      </div>

      <AdminPanel
        title="Recent incidents"
        description="Service disruptions and recovery updates."
      >
        {previewMode ? (
          <div className="flex flex-col divide-y divide-border-subtle">
            {ADMIN_PREVIEW_INCIDENTS.map((incident) => (
              <div key={incident.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-3">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${incident.status === 'Monitoring' ? 'bg-warning-muted text-warning-text' : 'bg-success-muted text-success-text'}`}>
                    {incident.status === 'Monitoring' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-heading">{incident.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{incident.detail}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
                  <AdminBadge tone={incident.status === 'Resolved' ? 'success' : 'warning'}>{incident.status}</AdminBadge>
                  <span className="text-sm text-muted-foreground">{incident.time}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <HealthEmptyState />
        )}
      </AdminPanel>
    </div>
  )
}

function HealthEmptyState() {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-xl bg-surface-muted px-4 text-center text-sm text-muted-foreground">
      Live health checks will appear here when the monitoring API is connected.
    </div>
  )
}

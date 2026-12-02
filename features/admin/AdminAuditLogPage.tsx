'use client'

import { useMemo, useState } from 'react'
import { ScrollText, Search, ShieldCheck } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ADMIN_PREVIEW_AUDIT_LOG } from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminDataTable,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

const CATEGORIES = ['All categories', 'Workspace', 'User access', 'Communication', 'Pilot program']

export default function AdminAuditLogPage() {
  const previewMode = useAdminPreview()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')
  const entries = useMemo(() => {
    if (!previewMode) return []
    const query = search.trim().toLowerCase()
    return ADMIN_PREVIEW_AUDIT_LOG.filter((entry) => {
      const matchesCategory = category === 'All categories' || entry.category === category
      const matchesSearch = [entry.actor, entry.action, entry.target, entry.category]
        .join(' ')
        .toLowerCase()
        .includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, previewMode, search])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operations"
        title="Audit log"
        description="A searchable, read-only record of important changes across platform administration."
        action={
          <AdminBadge tone="neutral">
            <ShieldCheck size={14} className="mr-1.5" />
            Read only
          </AdminBadge>
        }
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard icon={ScrollText} label="Recorded events" value={previewMode ? '24,891' : '—'} detail="Retained for platform review" />
        <AdminMetricCard icon={ShieldCheck} label="Admin actions" value={previewMode ? '1,284' : '—'} detail="In the last 30 days" />
        <AdminMetricCard icon={Search} label="Security events" value={previewMode ? '18' : '—'} detail="Flagged for review" />
      </div>

      <AdminPanel
        title="Activity history"
        description="Every change includes an actor, action, and target."
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
              <Input
                aria-label="Search audit log"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search events"
                className="pl-9"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Filter audit categories" className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      >
        <AdminDataTable
          rows={entries}
          emptyMessage={previewMode ? 'No audit events match your filters.' : 'Audit events will appear when the admin API is connected.'}
          columns={[
            {
              label: 'Event',
              render: (entry) => (
                <div>
                  <p className="font-semibold text-heading">{entry.action}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{entry.category} · {entry.target}</p>
                </div>
              ),
            },
            { label: 'Actor', render: (entry) => <span className="text-sm font-medium text-body">{entry.actor}</span> },
            {
              label: 'Severity',
              render: (entry) => (
                <AdminBadge tone={entry.severity === 'Warning' ? 'warning' : 'info'}>
                  {entry.severity}
                </AdminBadge>
              ),
            },
            { label: 'Time', render: (entry) => <span className="whitespace-nowrap text-sm text-muted-foreground">{entry.time}</span> },
          ]}
        />
      </AdminPanel>
    </div>
  )
}

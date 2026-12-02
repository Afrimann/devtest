'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, Search, Users, Rocket } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ADMIN_PREVIEW_PILOTS } from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminDataTable,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

export default function AdminPilotWorkspacesPage() {
  const previewMode = useAdminPreview()
  const [search, setSearch] = useState('')
  const pilots = useMemo(() => {
    if (!previewMode) return []
    const query = search.trim().toLowerCase()
    return ADMIN_PREVIEW_PILOTS.filter((pilot) =>
      [pilot.workspace, pilot.contact, pilot.email, pilot.health]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [previewMode, search])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operations"
        title="Pilot workspaces"
        description="Track onboarding progress, product engagement, and upcoming pilot decisions."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard icon={Rocket} label="Active pilots" value={previewMode ? '24' : '—'} detail="Across 8 countries" />
        <AdminMetricCard icon={Users} label="Pilot members" value={previewMode ? '318' : '—'} detail="Across active pilots" />
        <AdminMetricCard icon={CalendarDays} label="Ending this month" value={previewMode ? '3' : '—'} detail="Review before renewal" />
        <AdminMetricCard icon={Rocket} label="Conversion rate" value={previewMode ? '68%' : '—'} detail="Pilot to paid plan" />
      </div>

      <AdminPanel
        title="Pilot program"
        description="Sample workspaces with upcoming check-ins and renewal dates."
        action={
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <Input
              aria-label="Search pilot workspaces"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search workspace or contact"
              className="pl-9"
            />
          </div>
        }
      >
        <AdminDataTable
          rows={pilots}
          emptyMessage={previewMode ? 'No pilot workspaces match your search.' : 'Pilot program data will appear when the admin API is connected.'}
          columns={[
            {
              label: 'Workspace',
              render: (pilot) => (
                <div>
                  <p className="font-semibold text-heading">{pilot.workspace}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{pilot.email}</p>
                </div>
              ),
            },
            { label: 'Program contact', render: (pilot) => <span className="text-sm text-body">{pilot.contact}</span> },
            {
              label: 'Pilot dates',
              render: (pilot) => (
                <div>
                  <p className="text-sm text-body">Started {formatDate(pilot.startedAt)}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">Ends {formatDate(pilot.endsAt)}</p>
                </div>
              ),
            },
            {
              label: 'Activity',
              render: (pilot) => (
                <AdminBadge tone={pilot.activity === 'High' ? 'success' : pilot.activity === 'Medium' ? 'info' : 'warning'}>
                  {pilot.activity}
                </AdminBadge>
              ),
            },
            {
              label: 'Health',
              render: (pilot) => (
                <AdminBadge tone={pilot.health === 'On track' ? 'success' : pilot.health === 'At risk' ? 'danger' : 'warning'}>
                  {pilot.health}
                </AdminBadge>
              ),
            },
          ]}
        />
      </AdminPanel>
    </div>
  )
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
}

'use client'

import { useMemo, useState } from 'react'
import { Building2, Search, Users, ContactRound } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ADMIN_PREVIEW_WORKSPACES } from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminDataTable,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

export default function AdminWorkspacesPage() {
  const previewMode = useAdminPreview()
  const [search, setSearch] = useState('')
  const workspaces = useMemo(() => {
    if (!previewMode) return []
    const query = search.trim().toLowerCase()
    return ADMIN_PREVIEW_WORKSPACES.filter((workspace) =>
      [workspace.name, workspace.owner, workspace.region]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [previewMode, search])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Platform"
        title="Workspaces"
        description="Monitor workspace growth, plan mix, and adoption across the platform."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard icon={Building2} label="Total workspaces" value={previewMode ? '1,284' : '—'} detail="Across 18 countries" trend={previewMode ? '+12.8%' : undefined} />
        <AdminMetricCard icon={Users} label="Active this month" value={previewMode ? '1,106' : '—'} detail="86% of all workspaces" />
        <AdminMetricCard icon={ContactRound} label="New this month" value={previewMode ? '184' : '—'} detail="Compared with 163 last month" trend={previewMode ? '+12.9%' : undefined} />
      </div>

      <AdminPanel
        title="All workspaces"
        description={previewMode ? `${ADMIN_PREVIEW_WORKSPACES.length} sample workspaces` : 'Workspace directory'}
        action={
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <Input
              aria-label="Search workspaces"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, owner, or region"
              className="pl-9"
            />
          </div>
        }
      >
        <AdminDataTable
          rows={workspaces}
          emptyMessage={previewMode ? 'No workspaces match your search.' : 'Workspace data will appear here when the admin API is connected.'}
          columns={[
            {
              label: 'Workspace',
              render: (workspace) => (
                <div>
                  <p className="font-semibold text-heading">{workspace.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{workspace.region}</p>
                </div>
              ),
            },
            {
              label: 'Owner',
              render: (workspace) => (
                <div>
                  <p className="text-sm font-medium text-heading">{workspace.owner}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{workspace.email}</p>
                </div>
              ),
            },
            { label: 'Plan', render: (workspace) => <span className="text-sm text-body">{workspace.plan}</span> },
            { label: 'Members', render: (workspace) => <span className="text-sm text-body">{workspace.members}</span> },
            { label: 'Contacts', render: (workspace) => <span className="text-sm text-body">{workspace.contacts.toLocaleString()}</span> },
            {
              label: 'Status',
              render: (workspace) => (
                <AdminBadge tone={workspace.status === 'Active' ? 'success' : workspace.status === 'Pilot' ? 'info' : 'warning'}>
                  {workspace.status}
                </AdminBadge>
              ),
            },
          ]}
        />
      </AdminPanel>
    </div>
  )
}

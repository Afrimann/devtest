'use client'

import { useMemo, useState } from 'react'
import { Search, Users, UserCheck, UserRoundX } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ADMIN_PREVIEW_USERS } from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminDataTable,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

export default function AdminUsersPage() {
  const previewMode = useAdminPreview()
  const [search, setSearch] = useState('')
  const users = useMemo(() => {
    if (!previewMode) return []
    const query = search.trim().toLowerCase()
    return ADMIN_PREVIEW_USERS.filter((user) =>
      [user.name, user.email, user.workspace]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [previewMode, search])
  const activeUsers = ADMIN_PREVIEW_USERS.filter((user) => user.status === 'Active').length

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Platform"
        title="Users"
        description="Review accounts, workspace membership, and account status across HarvestTrack."
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminMetricCard icon={Users} label="Registered users" value={previewMode ? '8,492' : '—'} detail="Across all workspaces" trend={previewMode ? '+8.4%' : undefined} />
        <AdminMetricCard icon={UserCheck} label="Active accounts" value={previewMode ? '7,916' : '—'} detail="Signed in this month" />
        <AdminMetricCard icon={UserRoundX} label="Invited or suspended" value={previewMode ? String(576) : '—'} detail="Requires follow-up" />
      </div>

      <AdminPanel
        title="Platform users"
        description={previewMode ? `${activeUsers.toLocaleString()} active in this sample` : 'User directory'}
        action={
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <Input
              aria-label="Search users"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, or workspace"
              className="pl-9"
            />
          </div>
        }
      >
        <AdminDataTable
          rows={users}
          emptyMessage={previewMode ? 'No users match your search.' : 'User data will appear here when the admin API is connected.'}
          columns={[
            {
              label: 'User',
              render: (user) => (
                <div>
                  <p className="font-semibold text-heading">{user.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
                </div>
              ),
            },
            { label: 'Workspace', render: (user) => <span className="text-sm text-body">{user.workspace}</span> },
            { label: 'Role', render: (user) => <span className="text-sm text-body">{user.role}</span> },
            { label: 'Last active', render: (user) => <span className="text-sm text-muted-foreground">{user.lastActive}</span> },
            {
              label: 'Status',
              render: (user) => (
                <AdminBadge tone={user.status === 'Active' ? 'success' : user.status === 'Invited' ? 'warning' : 'danger'}>
                  {user.status}
                </AdminBadge>
              ),
            },
          ]}
        />
      </AdminPanel>
    </div>
  )
}

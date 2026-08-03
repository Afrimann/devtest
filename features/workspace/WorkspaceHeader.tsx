'use client'

import { usePathname } from 'next/navigation'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import HeaderActions from './HeaderActions'
import PageBreadcrumb, { type BreadcrumbItem } from './PageBreadcrumb'
import { usePageHeader } from './PageHeaderContext'
import { WORKSPACE_PAGE_TITLES } from './page-titles'

/**
 * The one desktop header for every workspace route (mounted by
 * WorkspaceShell). Replaces the former DashboardHeader / ContactsHeader /
 * TeamHeader trio, which were identical apart from the breadcrumb label and
 * the dashboard's search input — search stays a dashboard-only feature.
 *
 * Title logic:
 *  - static routes: breadcrumb from WORKSPACE_PAGE_TITLES
 *  - dynamic routes (contacts/[id], events/[id]): the page registers its
 *    entity name via useEntityPageTitle; while it loads the leaf crumb is a
 *    skeleton bar, per the no-textual-loading rule.
 */
export default function WorkspaceHeader() {
  const pathname = usePathname()
  const { override } = usePageHeader()

  const segments = pathname.split('/').filter(Boolean)
  const workspaceId = segments[0]
  const section = segments[1] ?? 'dashboard'
  const sectionTitle = WORKSPACE_PAGE_TITLES[section] ?? 'Dashboard'
  const base = `/${workspaceId}`
  const isDashboard = section === 'dashboard'
  const hasEntityLeaf = override !== null && segments.length > 2

  const items: BreadcrumbItem[] = isDashboard
    ? [{ label: 'Dashboard' }]
    : hasEntityLeaf
      ? [
          { label: 'Dashboard', href: `${base}/dashboard` },
          { label: sectionTitle, href: `${base}/${section}` },
          { label: override.title ?? '' },
        ]
      : [{ label: 'Dashboard', href: `${base}/dashboard` }, { label: sectionTitle }]

  return (
    <header className="hidden md:flex items-center justify-between px-4 py-3 h-15 bg-surface border-b border-border shrink-0">
      {isDashboard ? (
        <div className="flex items-center gap-6">
          <div className="flex relative items-center">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle"
            />
            <Input
              type="search"
              placeholder="Search contacts, tasks, events..."
              className="w-[400px] pl-8 pr-9"
            />
          </div>
        </div>
      ) : (
        <PageBreadcrumb items={items} leafLoading={hasEntityLeaf && override.isLoading} />
      )}
      <HeaderActions />
    </header>
  )
}

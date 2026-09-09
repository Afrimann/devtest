import {
  LayoutDashboard,
  Building2,
  Users,
  Contact,
  BarChart2,
  ClipboardList,
  Megaphone,
  Rocket,
  Activity,
  ScrollText,
  type LucideIcon,
} from 'lucide-react'

export interface AdminNavItem {
  label: string
  href: string
  icon: LucideIcon
}

export interface AdminNavSection {
  title: string
  items: AdminNavItem[]
}

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard }],
  },
  {
    title: 'Platform',
    items: [
      { label: 'Workspaces', href: '/admin/workspaces', icon: Building2 },
      { label: 'Users', href: '/admin/users', icon: Users },
      { label: 'Contacts', href: '/admin/contacts', icon: Contact },
      { label: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Waitlist', href: '/admin/waitlist', icon: ClipboardList },
      { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
      { label: 'Pilot Workspaces', href: '/admin/pilot-workspaces', icon: Rocket },
      { label: 'System Health', href: '/admin/system-health', icon: Activity },
      { label: 'Audit Log', href: '/admin/audit-log', icon: ScrollText },
    ],
  },
]

export const ADMIN_PAGE_TITLES: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/workspaces': 'Workspaces',
  '/admin/users': 'Users',
  '/admin/contacts': 'Contacts',
  '/admin/analytics': 'Analytics',
  '/admin/waitlist': 'Waitlist',
  '/admin/announcements': 'Announcements',
  '/admin/pilot-workspaces': 'Pilot Workspaces',
  '/admin/system-health': 'System Health',
  '/admin/audit-log': 'Audit Log',
}

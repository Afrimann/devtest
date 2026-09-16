'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  GitBranch,
  Calendar,
  QrCode,
  TrendingUp,
  BarChart2,
  UserCheck,
  CreditCard,
  Settings,
  HelpCircle,
  type LucideIcon,
  LogOut,
  ChevronsUpDown,
  Check,
  Plus,
  PanelLeft,
  HeartHandshake,
  ClipboardCheck,
  LifeBuoy,
  Building2,
} from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaces, useActivateWorkspace } from '@/lib/hooks/useWorkspace'
import { useWorkspaceUnreadCounts } from '@/lib/hooks/useNotifications'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

interface NavItem {
  label: string
  icon: LucideIcon
  href: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

function buildNavSections(workspaceId: string, isOwner: boolean): NavSection[] {
  const base = `/${workspaceId}`
  return [
    {
      title: 'Workspace',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, href: `${base}/dashboard` },
        { label: 'Contacts', icon: Users, href: `${base}/contacts` },
        { label: 'Tasks', icon: ClipboardCheck, href: `${base}/tasks` },
        { label: 'Pipeline', icon: GitBranch, href: `${base}/pipeline` },
        { label: 'Events', icon: Calendar, href: `${base}/events` },
      ],
    },
    {
      title: 'Analytics',
      items: [
        { label: 'QR Analytics', icon: QrCode, href: `${base}/qr-analytics` },
        { label: 'Pipeline Analytics', icon: TrendingUp, href: `${base}/pipeline-analytics` },
        { label: 'Team Analytics', icon: BarChart2, href: `${base}/team-analytics` },
      ],
    },
    {
      title: 'Admin',
      items: [
        { label: 'Team', icon: UserCheck, href: `${base}/team` },
        { label: 'Care Cadences', icon: HeartHandshake, href: `${base}/care-cadences` },
        { label: 'Billing', icon: CreditCard, href: `${base}/billing` },
        ...(isOwner
          ? [{ label: 'Workspace Settings', icon: Building2, href: `${base}/workspace-settings` }]
          : []),
        { label: 'Help Centre', icon: HelpCircle, href: `${base}/help` },
        { label: 'Support', icon: LifeBuoy, href: `${base}/support` },
        { label: 'Settings', icon: Settings, href: `${base}/profile` },
        { label: 'Signout', icon: LogOut, href: '/logout' },
      ],
    },
  ]
}

interface SidebarProps {
  isOpen: boolean
  onClose?: () => void
  onToggle?: () => void
}

export default function Sidebar({ isOpen, onClose, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const workspace = useWorkspaceStore((state) => state.workspace)
  const user = useUserStore((state) => state.user)
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const navSections = workspace ? buildNavSections(workspace.id, isOwner) : []
  const userInitials = user?.email ? user.email.split('@')[0].slice(0, 2).toUpperCase() : 'US'
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { data: workspaces } = useWorkspaces()
  const activate = useActivateWorkspace()
  const unreadCounts = useWorkspaceUnreadCounts()
  const hasUnreadElsewhere = (workspaces ?? []).some(
    (ws) => ws.id !== workspace?.id && (unreadCounts[ws.id] ?? 0) > 0,
  )

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [dropdownOpen])

  // Close dropdown when sidebar collapses
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen)
    if (!isOpen) setDropdownOpen(false)
  }

  return (
    <aside
      className="flex flex-col h-full shrink-0 transition-all duration-300 ease-in-out overflow-hidden"
      style={{ width: isOpen ? '256px' : '64px', backgroundColor: '#1c3526' }}
    >
      {/* Workspace switcher */}
      <div className="shrink-0" ref={dropdownRef}>
        <div className="flex items-center">
          <button
            onClick={() => isOpen && setDropdownOpen((v) => !v)}
            className="flex items-center gap-3 py-5 transition-colors duration-150 min-w-0"
            style={{
              paddingLeft: '16px',
              paddingRight: isOpen ? '4px' : '16px',
              cursor: isOpen ? 'pointer' : 'default',
              flex: isOpen ? 1 : '0 0 auto',
            }}
            onMouseEnter={(e) => { if (isOpen) e.currentTarget.style.backgroundColor = '#1e3d29' }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
            aria-label={hasUnreadElsewhere ? 'Switch workspace, unread notifications in other workspaces' : 'Switch workspace'}
          >
            <div className="relative shrink-0">
              <Logo size={32} />
              {hasUnreadElsewhere && (
                <span
                  aria-hidden="true"
                  className="absolute rounded-full bg-destructive"
                  style={{ top: -1, right: -1, width: 9, height: 9, border: '2px solid #1c3526' }}
                />
              )}
            </div>

            <div
              className="flex-1 min-w-0 text-left overflow-hidden transition-all duration-300"
              style={{ width: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0, whiteSpace: 'nowrap' }}
            >
              <p className="text-white font-bold text-base leading-tight">HarvestTrack</p>
              <p className="truncate" style={{ color: '#86a898', fontSize: 'var(--font-size-sm)' }}>
                {workspace?.name ?? 'No workspace'}
              </p>
            </div>

            {isOpen && (
              <ChevronsUpDown
                size={14}
                className="shrink-0 text-subtle"
                style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
              />
            )}
          </button>

          {/* Collapse toggle — top right of the sidebar */}
          {isOpen && onToggle && (
            <button
              onClick={onToggle}
              className="flex items-center justify-center rounded-lg transition-colors duration-150 shrink-0 mr-3"
              style={{ width: 28, height: 28, color: '#86a898' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1e3d29')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Collapse sidebar"
            >
              <PanelLeft size={16} />
            </button>
          )}
        </div>

        {/* Dropdown */}
        {dropdownOpen && isOpen && (
          <div
            className="mx-2 mb-1 rounded-lg overflow-hidden"
            style={{ backgroundColor: '#1a3324', border: '1px solid #2a4d38' }}
          >
            {workspaces && workspaces.length > 0 && (
              <>
                {workspaces.map((ws) => {
                  const isActive = ws.id === workspace?.id
                  const unread = unreadCounts[ws.id] ?? 0
                  return (
                    <button
                      key={ws.id}
                      onClick={() => { activate(ws); setDropdownOpen(false) }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 transition-colors duration-150"
                      style={{ color: isActive ? 'var(--color-surface)' : '#9fbfaf' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#253e2d')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      aria-label={unread > 0 ? `${ws.name}, ${unread} unread notifications` : ws.name}
                    >
                      <span className="shrink-0" style={{ width: 13 }}>
                        {isActive && <Check size={13} className="text-primary-bright" />}
                      </span>
                      <span className="text-sm font-medium truncate flex-1 text-left">{ws.name}</span>
                      {unread > 0 && (
                        <span
                          aria-hidden="true"
                          className="shrink-0 rounded-full bg-destructive text-white font-semibold flex items-center justify-center min-w-4 h-4 px-1 text-[10px] leading-none"
                        >
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </button>
                  )
                })}
                <div className="mx-3 my-1" style={{ height: 1, backgroundColor: '#2a4d38' }} />
              </>
            )}

            <button
              onClick={() => { router.push('/workspace/create'); setDropdownOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 transition-colors duration-150"
              style={{ color: '#86a898' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#253e2d')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Plus size={13} className="shrink-0" />
              <span className="text-sm">Create workspace</span>
            </button>
          </div>
        )}
      </div>

      {/* Expand toggle — visible when collapsed */}
      {!isOpen && onToggle && (
        <div className="flex justify-center py-2">
          <button
            onClick={onToggle}
            className="flex items-center justify-center rounded-lg transition-colors duration-150"
            style={{ width: 28, height: 28, color: '#86a898' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1e3d29')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            aria-label="Expand sidebar"
          >
            <PanelLeft size={16} />
          </button>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2 scrollbar-none">
        {navSections.map((section) => (
          <div key={section.title} className="mb-4">
            {isOpen && (
              <p
                className="uppercase tracking-wider font-semibold px-3 mb-1"
                style={{ color: '#5a7a67', fontSize: 'var(--font-size-sm)' }}
              >
                {section.title}
              </p>
            )}
            {!isOpen && <div className="h-4" />}
            {section.items.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={!isOpen ? item.label : undefined}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 mb-0.5 transition-colors duration-150"
                  style={{
                    backgroundColor: isActive ? '#1e3d29' : 'transparent',
                    color: isActive ? 'var(--color-surface)' : '#9fbfaf',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#1a3324'
                      e.currentTarget.style.color = 'var(--color-surface)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                      e.currentTarget.style.color = '#9fbfaf'
                    }
                  }}
                >
                  <item.icon
                    size={18}
                    className="shrink-0"
                    color={isActive ? 'var(--color-primary-bright)' : 'currentColor'}
                  />
                  <span
                    className="text-sm font-medium overflow-hidden transition-all duration-300 whitespace-nowrap"
                    style={{ maxWidth: isOpen ? 200 : 0, opacity: isOpen ? 1 : 0 }}
                  >
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Plan badge
      <div
        className="shrink-0 mx-2 mb-2 rounded-lg p-3 transition-all duration-300"
        style={{ backgroundColor: '#1e3d29' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center rounded-full shrink-0"
            style={{ width: 28, height: 28, backgroundColor: 'var(--color-primary)' }}
          >
            <span className="text-white font-bold" style={{ fontSize: 10 }}>F</span>
          </div>
          <div
            className="overflow-hidden transition-all duration-300"
            style={{ width: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0, whiteSpace: 'nowrap' }}
          >
            <p className="text-white font-semibold" style={{ fontSize: 'var(--font-size-sm)' }}>Free plan</p>
            <p style={{ color: '#86a898', fontSize: 'var(--font-size-sm)' }}>Up to 500 contacts • 30 used today</p>
          </div>
        </div>
      </div> */}

      <button
        onClick={() => workspace && router.push(`/${workspace.id}/profile`)}
        className="shrink-0 mx-2 mb-3 flex items-center gap-2.5 rounded-lg p-2 transition-colors duration-150"
        style={{ backgroundColor: '#1e3d29', border: '1px solid #2a4d38' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#253e2d')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1e3d29')}
        aria-label="Your profile"
      >
        <Avatar style={{ width: 28, height: 28 }} className="shrink-0">
          <AvatarImage src={user?.image ?? undefined} alt={user?.username ?? 'User'} />
          <AvatarFallback className="text-white bg-primary" style={{ fontSize: 10 }}>
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <div
          className="overflow-hidden text-left transition-all duration-300"
          style={{ width: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0, whiteSpace: 'nowrap' }}
        >
          <p className="text-white font-semibold truncate" style={{ fontSize: 'var(--font-size-sm)', maxWidth: 160 }}>
            {user?.username || user?.fullName || 'Your profile'}
          </p>
        </div>
      </button>
    </aside>
  )
}

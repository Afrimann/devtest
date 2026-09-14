'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  User,
  Shield,
  HelpCircle,
  LifeBuoy,
  FileText,
  ChevronRight,
  LogOut,
  Loader2,
  GitBranch,
  Calendar,
  QrCode,
  TrendingUp,
  BarChart2,
  CreditCard,
  HeartHandshake,
  ClipboardCheck,
  UserCheck,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useLogout } from '@/lib/hooks/useAuth'
import { useDeleteWorkspace } from '@/lib/hooks/useWorkspace'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import WorkspaceSettingsForm from './WorkspaceSettingsForm'

interface NavItem {
  icon: LucideIcon
  label: string
  href: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

function buildSections(workspaceId: string): NavSection[] {
  const base = `/${workspaceId}`
  return [
    {
      title: 'Workspace',
      items: [
        { icon: GitBranch, label: 'Pipeline', href: `${base}/pipeline` },
        { icon: Calendar, label: 'Events', href: `${base}/events` },
        { icon: ClipboardCheck, label: 'Tasks', href: `${base}/tasks` },
      ],
    },
    {
      title: 'Analytics',
      items: [
        { icon: QrCode, label: 'QR Analytics', href: `${base}/qr-analytics` },
        { icon: TrendingUp, label: 'Pipeline Analytics', href: `${base}/pipeline-analytics` },
        { icon: BarChart2, label: 'Team Analytics', href: `${base}/team-analytics` },
      ],
    },
    {
      title: 'Admin',
      items: [
        { icon: UserCheck, label: 'Team', href: `${base}/team` },
        { icon: HeartHandshake, label: 'Care Cadences', href: `${base}/care-cadences` },
        { icon: CreditCard, label: 'Billing', href: `${base}/billing` },
      ],
    },
  ]
}

function buildSettings(workspaceId: string): NavItem[] {
  const base = `/${workspaceId}`
  return [
    { icon: User, label: 'Profile', href: `${base}/profile` },
    { icon: Shield, label: 'Privacy & Security', href: `${base}/profile?tab=security` },
    { icon: HelpCircle, label: 'Help Centre', href: `${base}/help` },
    { icon: LifeBuoy, label: 'Support', href: `${base}/support` },
    { icon: FileText, label: 'Privacy Policy', href: '/privacy' },
  ]
}

function NavGroup({ section, delay, router }: { section: NavSection; delay: number; router: ReturnType<typeof useRouter> }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <p className="px-1 mb-1.5 text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-subtle)' }}>
        {section.title}
      </p>
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
        {section.items.map((item, i) => (
          <button
            key={item.label}
            onClick={() => router.push(item.href)}
            className="w-full flex items-center gap-3 px-5 py-4 transition-colors duration-150"
            style={{ borderBottom: i < section.items.length - 1 ? '1px solid var(--color-surface-muted)' : 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-muted)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <item.icon size={20} style={{ color: 'var(--color-primary-bright)' }} />
            <span className="flex-1 text-left font-medium" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}>
              {item.label}
            </span>
            <ChevronRight size={18} style={{ color: 'var(--color-subtle)' }} />
          </button>
        ))}
      </div>
    </motion.div>
  )
}

export default function MorePage() {
  const user = useUserStore((state) => state.user)
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { mutate: logout, isPending } = useLogout()
  const deleteWorkspace = useDeleteWorkspace()
  const router = useRouter()
  const params = useParams<{ workspaceId: string }>()
  const sections = buildSections(params.workspaceId)
  const settings = buildSettings(params.workspaceId)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)
  const canDeleteWorkspace =
    !memberLoading &&
    (!currentMember || currentMember.isOwner || currentMember.permissions.includes('WORKSPACE_DELETE'))

  const initials = user?.email
    ? user.email.split('@')[0].split('.').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'US'

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <div className="p-4 sm:p-6 flex flex-col gap-5">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl p-5 flex items-center gap-4 cursor-pointer"
          style={{ border: '1px solid var(--color-border-card)' }}
          onClick={() => router.push(`/${params.workspaceId}/profile`)}
        >
          <Avatar style={{ width: 52, height: 52 }}>
            <AvatarImage src={user?.image ?? undefined} alt={user?.username ?? 'User'} />
            <AvatarFallback className="text-white bg-primary" style={{ fontSize: 'var(--font-size-lg)' }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold truncate" style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-heading)' }}>
              {user?.username || user?.fullName || 'User'}
            </p>
            <p className="truncate" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-muted)' }}>
              {user?.email}
            </p>
          </div>
        </motion.div>

        {/* Overflow nav sections */}
        {sections.map((section, i) => (
          <NavGroup key={section.title} section={section} delay={0.04 * (i + 1)} router={router} />
        ))}

        {/* Settings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <p className="px-1 mb-1.5 text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-subtle)' }}>
            Settings
          </p>
          <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
            {settings.map((item, i) => (
              <button
                key={item.label}
                onClick={() => router.push(item.href)}
                className="w-full flex items-center gap-3 px-5 py-4 transition-colors duration-150"
                style={{ borderBottom: i < settings.length - 1 ? '1px solid var(--color-surface-muted)' : 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-muted)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <item.icon size={20} style={{ color: 'var(--color-muted)' }} />
                <span className="flex-1 text-left font-medium" style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-heading)' }}>
                  {item.label}
                </span>
                <ChevronRight size={18} style={{ color: 'var(--color-subtle)' }} />
              </button>
            ))}
          </div>
        </motion.div>

        {/* Workspace settings — owner only */}
        {isOwner && workspace && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.22 }}
          >
            <p className="px-1 mb-1.5 text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-subtle)' }}>
              Workspace settings
            </p>
            <WorkspaceSettingsForm workspace={workspace} />
          </motion.div>
        )}

        {/* Sign out */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.24 }}
          onClick={() => logout()}
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 rounded-2xl py-4 font-semibold text-white transition-all duration-150"
          style={{ backgroundColor: 'var(--color-destructive)', opacity: isPending ? 0.8 : 1 }}
          onMouseEnter={(e) => { if (!isPending) e.currentTarget.style.backgroundColor = 'var(--color-destructive)' }}
          onMouseLeave={(e) => { if (!isPending) e.currentTarget.style.backgroundColor = 'var(--color-destructive)' }}
        >
          {isPending ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />}
          <span>{isPending ? 'Signing out…' : 'Sign out'}</span>
        </motion.button>

        {/* Danger Zone */}
        {canDeleteWorkspace && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.28 }}
            className="rounded-2xl overflow-hidden"
            style={{ border: '1.5px solid var(--color-destructive-ring)' }}
          >
            <div className="px-5 py-3" style={{ backgroundColor: 'var(--color-destructive-muted)' }}>
              <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--color-destructive)' }}>
                Danger Zone
              </p>
            </div>
            <div className="bg-white px-5 py-4 flex items-center gap-3">
              <Trash2 size={20} style={{ color: 'var(--color-destructive)' }} className="shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm" style={{ color: 'var(--color-heading)' }}>Delete workspace</p>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
                  Permanently removes this workspace and all its data.
                </p>
              </div>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="shrink-0 text-sm font-semibold px-3 py-1.5 rounded-lg border transition-colors duration-150"
                style={{ color: 'var(--color-destructive)', borderColor: 'var(--color-destructive-ring)', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-destructive-muted)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete workspace</DialogTitle>
            <DialogDescription>
              This will permanently delete{' '}
              <span className="font-semibold text-heading">{workspace?.name ?? 'this workspace'}</span>,
              including all contacts, members, and data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteWorkspace.isPending}
              onClick={() => {
                setShowDeleteDialog(false)
                deleteWorkspace.mutate(params.workspaceId)
              }}
            >
              {deleteWorkspace.isPending && <Loader2 size={14} className="animate-spin" />}
              Delete workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

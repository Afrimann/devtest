'use client'

import { useUserStore } from '@/lib/stores/user.store'
import NotificationBell from './NotificationBell'
import { usePageHeader } from './PageHeaderContext'

interface MobileWorkspaceHeaderProps {
  title?: string
}

export default function MobileWorkspaceHeader({ title = 'Dashboard' }: MobileWorkspaceHeaderProps) {
  const user = useUserStore((s) => s.user)
  // Dynamic routes (contact/event detail) override the static section title
  // with the entity's name once it has loaded; until then show the section
  // title rather than any loading text.
  const { override } = usePageHeader()
  const shownTitle = override?.title && !override.isLoading ? override.title : title
  const initials = user?.email
    ? user.email.split('@')[0].slice(0, 2).toUpperCase()
    : 'US'

  return (
    <header className="bg-surface px-5 py-4 border-b border-border-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
            style={{
              width: 34,
              height: 34,
              backgroundColor: 'var(--color-success-muted)',
              color: 'var(--color-primary-dark)',
            }}
          >
            {initials}
          </div>
          <span className="font-semibold text-base text-heading">{shownTitle}</span>
        </div>

        <NotificationBell variant="mobile" />
      </div>
    </header>
  )
}

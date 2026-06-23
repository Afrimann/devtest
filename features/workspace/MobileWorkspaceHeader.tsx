'use client'

import { Bell } from 'lucide-react'
import { useUserStore } from '@/lib/stores/user.store'

interface MobileWorkspaceHeaderProps {
  title?: string
}

export default function MobileWorkspaceHeader({ title = 'Home' }: MobileWorkspaceHeaderProps) {
  const user = useUserStore((s) => s.user)
  const initials = user?.email
    ? user.email.split('@')[0].slice(0, 2).toUpperCase()
    : 'US'

  return (
    <header className="bg-surface px-5 py-4 border-b border-border-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
            style={{ width: 34, height: 34, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary-dark)' }}
          >
            {initials}
          </div>
          <span className="font-semibold text-base text-heading">
            {title}
          </span>
        </div>

        <button className="relative p-1" aria-label="Notifications">
          <Bell className="h-6 w-6 fill-black text-black" />
          <span
            className="absolute top-0.5 right-0.5 rounded-full border-2 border-white bg-red-500"
            style={{ width: 10, height: 10 }}
          />
        </button>
      </div>
    </header>
  )
}
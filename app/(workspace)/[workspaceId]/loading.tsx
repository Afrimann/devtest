'use client'

import { usePathname } from 'next/navigation'
import { Logo } from '@/components/ui/logo'
import { workspacePageTitle } from '@/features/workspace/page-titles'

/**
 * Route-change loading state for every workspace page.
 *
 * This file sits *inside* [workspaceId]/layout.tsx, so Next.js swaps only the
 * layout's children: the sidebar, the desktop/mobile header and the bottom nav
 * stay mounted and interactive while the next route's RSC payload is in flight.
 *
 * Navigation is the one loading state that is branded rather than a
 * content-shaped skeleton (see components/ui/skeleton.tsx): the destination's
 * layout isn't knowable from here — this single fallback serves every child
 * route — so a skeleton would guess wrong more often than not. In-page data
 * loading still uses skeletons.
 *
 * The URL updates at the start of a transition, so usePathname() already
 * reports the *destination* while this renders. That's what lets the title name
 * the page being opened rather than the one being left. Detail routes resolve
 * to their section title ("Contacts"), since the entity name isn't fetched yet.
 *
 * Logo and both lines share one animated wrapper so they pulse as a single
 * unit rather than drifting out of phase.
 */
export default function WorkspaceLoading() {
  const pathname = usePathname()

  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-4 min-h-0 px-6"
      style={{ backgroundColor: 'var(--color-surface-muted)' }}
      role="status"
      aria-live="polite"
      data-testid="route-loading"
    >
      <div className="flex flex-col items-center gap-3 animate-route-pulse">
        <Logo size={56} />
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-bold text-heading">{workspacePageTitle(pathname)}</p>
          <p className="text-sm text-muted-foreground">Just a moment…</p>
        </div>
      </div>
    </div>
  )
}

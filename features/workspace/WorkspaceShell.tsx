'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useSession } from '@/lib/hooks/useAuth'
import { useWorkspaceSync } from '@/lib/hooks/useWorkspace'
import { useIsMobile } from '@/lib/hooks/useIsMobile'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { SplashScreen } from '@/components/ui/splash-screen'
import Sidebar from './Sidebar'
import MobileWorkspaceHeader from './MobileWorkspaceHeader'
import WorkspaceHeader from './WorkspaceHeader'
import { PageHeaderProvider } from './PageHeaderContext'
import { workspacePageTitle } from './page-titles'
import { BottomNav } from './footer-nav/bottom-nav'
import NewContactModal from './contacts/NewContactModal'
import EditContactModal from './contacts/EditContactModal'

export default function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const session = useSession()
  const workspace = useWorkspaceStore((state) => state.workspace)
  const router = useRouter()
  const pathname = usePathname()
  const isMobile = useIsMobile()

  const pageTitle = useMemo(() => workspacePageTitle(pathname), [pathname])
  const workspaceId = workspace?.id

  useWorkspaceSync()

  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile)

  // Reset the sidebar's open/closed default whenever the mobile breakpoint is crossed.
  const [prevIsMobile, setPrevIsMobile] = useState(isMobile)
  if (isMobile !== prevIsMobile) {
    setPrevIsMobile(isMobile)
    setSidebarOpen(!isMobile)
  }

  // Close the drawer on route change (mobile only).
  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    if (isMobile) setSidebarOpen(false)
  }

  useEffect(() => {
    if (session.isError) {
      router.replace('/auth')
    }
  }, [session.isError, router])

  // Cold boot: no shell to show yet, so the splash covers the whole viewport.
  // On isError the redirect above is already in flight — keep the splash up
  // rather than flashing a blank screen on the way to /auth.
  if (session.isLoading || session.isError) return <SplashScreen />

  return (
    <PageHeaderProvider>
    <div className="flex h-dvh overflow-hidden">
      {/* ── Desktop sidebar (inline) ── */}
      {!isMobile && (
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen((prev) => !prev)}
        />
      )}

      {/* ── Mobile drawer + backdrop ── */}
      {isMobile && (
        <>
          <div
            className="fixed inset-0 z-40 transition-opacity duration-300"
            style={{
              backgroundColor: 'rgba(0,0,0,0.45)',
              opacity: sidebarOpen ? 1 : 0,
              pointerEvents: sidebarOpen ? 'auto' : 'none',
            }}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div
            className="fixed left-0 top-0 h-full z-50 transition-transform duration-300 ease-in-out"
            style={{ transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}
          >
            <Sidebar isOpen={true} onClose={() => setSidebarOpen(false)} />
          </div>
        </>
      )}

      {/* ── Main content ── */}
      <div
        className={`flex flex-col flex-1 min-w-0 overflow-hidden ${isMobile ? 'pb-20' : ''}`}
      >
        {/* Mobile header */}
        {isMobile && <MobileWorkspaceHeader title={pageTitle} />}

        {/* Desktop header — one header for every workspace route */}
        {!isMobile && <WorkspaceHeader />}

        {children}

        {/* Mobile bottom nav */}
        {isMobile && workspaceId && <BottomNav workspaceId={workspaceId} />}
      </div>

      <NewContactModal />
      <EditContactModal />
    </div>
    </PageHeaderProvider>
  )
}

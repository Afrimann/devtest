'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useWorkspaceSync } from '@/lib/hooks/useWorkspace'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import Sidebar from './Sidebar'
import MobileWorkspaceHeader from './MobileWorkspaceHeader'
import { BottomNav } from './footer-nav/bottom-nav'
import NewContactModal from './contacts/NewContactModal'
import EditContactModal from './contacts/EditContactModal'

const pageTitleMap: Record<string, string> = {
  dashboard: 'Home',
  contacts: 'Contacts',
  team: 'Team',
  more: 'More',
  qr: 'QR',
  help: 'Help & Support',
  events: 'Events',
}

function derivePageTitle(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean)
  const page = segments[1] ?? 'dashboard'
  return pageTitleMap[page] ?? 'Home'
}

export default function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [storeHydrated, setStoreHydrated] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const workspace = useWorkspaceStore((state) => state.workspace)
  const router = useRouter()
  const pathname = usePathname()

  const pageTitle = useMemo(() => derivePageTitle(pathname), [pathname])
  const workspaceId = workspace?.id

  useWorkspaceSync()

  useEffect(() => {
    if (useAuthStore.persist?.hasHydrated()) {
      setStoreHydrated(true)
      return
    }
    return useAuthStore.persist?.onFinishHydration(() => setStoreHydrated(true))
  }, [])

  useEffect(() => {
    setHasMounted(true)
    const mq = window.matchMedia('(max-width: 1024px)')
    const mobile = mq.matches
    setIsMobile(mobile)
    setSidebarOpen(!mobile)

    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches)
      setSidebarOpen(!e.matches)
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Close drawer on route change (mobile only)
  useEffect(() => {
    if (isMobile) setSidebarOpen(false)
  }, [pathname, isMobile])

  useEffect(() => {
    if (hasMounted && storeHydrated && !isAuthenticated) {
      router.replace('/auth')
    }
  }, [hasMounted, storeHydrated, isAuthenticated, router])

  if (!hasMounted || !storeHydrated || !isAuthenticated) return null

  return (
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

        {children}

        {/* Mobile bottom nav */}
        {isMobile && workspaceId && <BottomNav workspaceId={workspaceId} />}
      </div>

      <NewContactModal />
      <EditContactModal />
    </div>
  )
}

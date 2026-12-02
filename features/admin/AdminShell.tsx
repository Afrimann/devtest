'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, X, LogOut } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { Button } from '@/components/ui/button'
import { SplashScreen } from '@/components/ui/splash-screen'
import {
  AdminPreviewProvider,
  useAdminPreviewRoute,
} from '@/lib/providers/AdminPreviewProvider'
import { useAdminGate, useAdminSignout } from '@/lib/hooks/useAdmin'
import { ADMIN_PAGE_TITLES } from './admin-nav'
import AdminSidebar from './AdminSidebar'

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const previewMode = useAdminPreviewRoute()
  const { admin, isReady } = useAdminGate(previewMode)
  const pathname = usePathname()
  const router = useRouter()
  const signout = useAdminSignout()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close the drawer on route change (mobile only).
  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setMobileOpen(false)
  }

  // Not yet known whether a session exists — avoid flashing protected
  // content (or the login redirect) before hydration settles.
  if (previewMode === null || !isReady) return <SplashScreen />

  const title = ADMIN_PAGE_TITLES[pathname] ?? 'Admin'

  return (
    <AdminPreviewProvider previewMode={previewMode}>
      <div className="flex h-dvh overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden lg:block h-full">
          <AdminSidebar previewMode={previewMode} />
        </div>

        {/* Mobile drawer + backdrop */}
        <div
          className="lg:hidden fixed inset-0 z-40 transition-opacity duration-300"
          style={{
            backgroundColor: 'rgba(0,0,0,0.45)',
            opacity: mobileOpen ? 1 : 0,
            pointerEvents: mobileOpen ? 'auto' : 'none',
          }}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
        <div
          className="lg:hidden fixed left-0 top-0 h-full z-50 transition-transform duration-300 ease-in-out"
          style={{ transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)' }}
        >
          <AdminSidebar previewMode={previewMode} />
        </div>

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <header className="flex items-center justify-between h-16 px-4 sm:px-6 border-b border-border bg-white shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden shrink-0 p-2 -ml-2 rounded-lg text-muted-foreground hover:bg-surface-hover transition-colors duration-150"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <Logo size={22} className="lg:hidden" />
              <h1 className="font-bold text-lg text-heading truncate">{title}</h1>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              {previewMode ? (
                <>
                  <span className="rounded-full bg-warning-muted px-2.5 py-1 text-xs font-semibold text-warning-text">
                    Preview mode · demo data
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => router.push('/admin/login')}
                  >
                    Exit preview
                  </Button>
                </>
              ) : (
                <>
                  {admin && (
                    <span className="hidden sm:inline text-sm text-muted-foreground">
                      {admin.email}
                    </span>
                  )}
                  <button
                    onClick={() => signout.mutate()}
                    disabled={signout.isPending}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-body border border-border hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50"
                  >
                    <LogOut size={14} />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
          </main>
        </div>
      </div>
    </AdminPreviewProvider>
  )
}

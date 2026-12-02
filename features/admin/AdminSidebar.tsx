'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ADMIN_NAV_SECTIONS } from './admin-nav'

export default function AdminSidebar({
  previewMode = false,
}: {
  previewMode?: boolean
}) {
  const pathname = usePathname()

  return (
    <aside
      className="flex flex-col h-full shrink-0 w-64"
      style={{ backgroundColor: '#1c3526' }}
    >
      {/* Wordmark — same palette as the workspace sidebar, distinguished by
          the shield mark + amber badge rather than a different color theme. */}
      <div className="flex items-center gap-3 px-4 py-5 shrink-0">
        <Logo size={32} />
        <div className="min-w-0">
          <p className="text-white font-bold text-base leading-tight">HarvestTrack</p>
          <span
            className="inline-flex items-center gap-1 mt-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: 'rgba(245,158,11,0.18)', color: '#f5b83d' }}
          >
            <ShieldCheck size={10} />
            Admin
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2 scrollbar-none">
        {ADMIN_NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mb-4">
            <p
              className="uppercase tracking-wider font-semibold px-3 mb-1"
              style={{ color: '#5a7a67', fontSize: 'var(--font-size-sm)' }}
            >
              {section.title}
            </p>
            {section.items.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={previewMode ? `${item.href}?preview=1` : item.href}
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
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
    </aside>
  )
}

'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'

interface PageBreadcrumbProps {
  page: string
}

export default function PageBreadcrumb({ page }: PageBreadcrumbProps) {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const base = workspace ? `/${workspace.id}` : ''

  return (
    <div className="flex items-center gap-2 text-sm">
      {page === 'Dashboard' ? (
        <span className="font-semibold" style={{ color: '#111827' }}>
          Dashboard
        </span>
      ) : (
        <>
          <Link href={`${base}/dashboard`} className="font-medium hover:underline" style={{ color: '#6b7280' }}>
            Dashboard
          </Link>
          <ChevronRight size={14} style={{ color: '#9ca3af' }} />
          <span className="font-semibold" style={{ color: '#111827' }}>
            {page}
          </span>
        </>
      )}
    </div>
  )
}

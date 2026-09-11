import type { Metadata } from 'next'
import { LayoutDashboard } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Admin Dashboard', robots: { index: false, follow: false } }

export default function AdminHomePage() {
  return (
    <ComingSoonPage
      icon={LayoutDashboard}
      description="Platform stat cards, a workspace/user growth chart, a recent activity feed, and a service health row will live here."
    />
  )
}

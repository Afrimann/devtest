import type { Metadata } from 'next'
import { Building2 } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Workspaces', robots: { index: false, follow: false } }

export default function AdminWorkspacesPage() {
  return (
    <ComingSoonPage
      icon={Building2}
      description="Search and manage every workspace on the platform — profile, members, contact and pipeline breakdown, events, activity log, QR analytics, and actions like suspend, reinstate, delete, or change plan tier."
    />
  )
}

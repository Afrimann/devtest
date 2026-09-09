import type { Metadata } from 'next'
import { Rocket } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Pilot Workspaces', robots: { index: false, follow: false } }

export default function AdminPilotWorkspacesPage() {
  return (
    <ComingSoonPage
      icon={Rocket}
      description="Workspaces on a manually assigned free pilot tier — onboarding date, pilot end date, Super Admin contact, activity level, and free-text call notes. Extend, convert to paid, or mark inactive."
    />
  )
}

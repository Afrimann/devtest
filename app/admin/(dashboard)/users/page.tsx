import type { Metadata } from 'next'
import { Users } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Users', robots: { index: false, follow: false } }

export default function AdminUsersPage() {
  return (
    <ComingSoonPage
      icon={Users}
      description="Every user across every workspace — profile, account status, activity summary, login history, and actions like suspend, reinstate, force password reset, or manually verify email."
    />
  )
}

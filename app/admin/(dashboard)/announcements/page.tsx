import type { Metadata } from 'next'
import { Megaphone } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Announcements', robots: { index: false, follow: false } }

export default function AdminAnnouncementsPage() {
  return (
    <ComingSoonPage
      icon={Megaphone}
      description="Broadcast a message to every workspace Super Admin at once, or reach out to a single workspace directly. Sent announcements will be logged here with date, subject, and recipient count."
    />
  )
}

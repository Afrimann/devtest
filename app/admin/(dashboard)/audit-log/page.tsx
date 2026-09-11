import type { Metadata } from 'next'
import { ScrollText } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Audit Log', robots: { index: false, follow: false } }

export default function AdminAuditLogPage() {
  return (
    <ComingSoonPage
      icon={ScrollText}
      description="A permanent, read-only record of every action taken in this dashboard — who did what, and to which workspace or user, in reverse chronological order."
    />
  )
}

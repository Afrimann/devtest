import type { Metadata } from 'next'
import { Activity } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'System Health', robots: { index: false, follow: false } }

export default function AdminSystemHealthPage() {
  return (
    <ComingSoonPage
      icon={Activity}
      description="Live status for the API server, database, Redis, BullMQ workers, email service, and web push — plus a job queue monitor and a filterable error log."
    />
  )
}

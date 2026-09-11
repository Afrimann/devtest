import type { Metadata } from 'next'
import { BarChart2 } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Analytics', robots: { index: false, follow: false } }

export default function AdminAnalyticsPage() {
  return (
    <ComingSoonPage
      icon={BarChart2}
      description="Platform-wide growth, engagement, and feature-usage metrics — workspaces and users over time, follow-up completion rate, most/least active workspaces, and QR vs manual capture ratio."
    />
  )
}

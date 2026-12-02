import type { Metadata } from 'next'
import AdminAnalyticsScreen from '@/features/admin/AdminAnalyticsPage'

export const metadata: Metadata = { title: 'Analytics', robots: { index: false, follow: false } }

export default function AdminAnalyticsPage() {
  return <AdminAnalyticsScreen />
}

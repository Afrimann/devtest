import type { Metadata } from 'next'
import AdminAnnouncementsScreen from '@/features/admin/AdminAnnouncementsPage'

export const metadata: Metadata = { title: 'Announcements', robots: { index: false, follow: false } }

export default function AdminAnnouncementsPage() {
  return <AdminAnnouncementsScreen />
}

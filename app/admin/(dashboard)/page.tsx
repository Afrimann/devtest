import type { Metadata } from 'next'
import AdminDashboardPage from '@/features/admin/AdminDashboardPage'

export const metadata: Metadata = { title: 'Admin Dashboard', robots: { index: false, follow: false } }

export default function AdminHomePage() {
  return <AdminDashboardPage />
}

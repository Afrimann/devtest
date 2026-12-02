import type { Metadata } from 'next'
import AdminSystemHealthScreen from '@/features/admin/AdminSystemHealthPage'

export const metadata: Metadata = { title: 'System Health', robots: { index: false, follow: false } }

export default function AdminSystemHealthPage() {
  return <AdminSystemHealthScreen />
}

import type { Metadata } from 'next'
import AdminUsersScreen from '@/features/admin/AdminUsersPage'

export const metadata: Metadata = { title: 'Users', robots: { index: false, follow: false } }

export default function AdminUsersPage() {
  return <AdminUsersScreen />
}

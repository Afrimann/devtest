import type { Metadata } from 'next'
import AdminContactsScreen from '@/features/admin/AdminContactsPage'

export const metadata: Metadata = { title: 'Contacts', robots: { index: false, follow: false } }

export default function AdminContactsPage() {
  return <AdminContactsScreen />
}

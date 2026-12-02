import type { Metadata } from 'next'
import AdminWorkspacesScreen from '@/features/admin/AdminWorkspacesPage'

export const metadata: Metadata = { title: 'Workspaces', robots: { index: false, follow: false } }

export default function AdminWorkspacesPage() {
  return <AdminWorkspacesScreen />
}

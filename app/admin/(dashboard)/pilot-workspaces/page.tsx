import type { Metadata } from 'next'
import AdminPilotWorkspacesScreen from '@/features/admin/AdminPilotWorkspacesPage'

export const metadata: Metadata = { title: 'Pilot Workspaces', robots: { index: false, follow: false } }

export default function AdminPilotWorkspacesPage() {
  return <AdminPilotWorkspacesScreen />
}

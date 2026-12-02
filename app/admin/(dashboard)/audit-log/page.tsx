import type { Metadata } from 'next'
import AdminAuditLogScreen from '@/features/admin/AdminAuditLogPage'

export const metadata: Metadata = { title: 'Audit Log', robots: { index: false, follow: false } }

export default function AdminAuditLogPage() {
  return <AdminAuditLogScreen />
}

import type { Metadata } from 'next'
import WaitlistTable from '@/features/admin/WaitlistTable'

export const metadata: Metadata = { title: 'Waitlist', robots: { index: false, follow: false } }

export default function AdminWaitlistPage() {
  return <WaitlistTable />
}

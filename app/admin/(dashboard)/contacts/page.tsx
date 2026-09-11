import type { Metadata } from 'next'
import { Contact } from 'lucide-react'
import ComingSoonPage from '@/features/admin/ComingSoonPage'

export const metadata: Metadata = { title: 'Contacts', robots: { index: false, follow: false } }

export default function AdminContactsPage() {
  return (
    <ComingSoonPage
      icon={Contact}
      description="An aggregated, platform-wide view — total contacts, source mix (QR vs manual vs CSV), pipeline stage breakdown, and growth over time. Individual contact records stay private to each workspace."
    />
  )
}

import type { Metadata } from 'next'
import ContactDetailPage from '@/features/workspace/contacts/ContactDetailPage'

// Browser-tab fallback; the page swaps in the contact's name once loaded.
export const metadata: Metadata = { title: 'Contacts' }

export default function ContactDetail() {
  return <ContactDetailPage />
}

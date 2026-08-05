import type { Metadata } from 'next'
import ContactsPage from '@/features/workspace/contacts/ContactsPage'

export const metadata: Metadata = { title: 'Contacts' }

export default function Contacts() {
  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <ContactsPage />
    </div>
  )
}

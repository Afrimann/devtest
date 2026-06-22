import ContactsHeader from '@/features/workspace/ContactsHeader'
import ContactsPage from '@/features/workspace/contacts/ContactsPage'

export default function Contacts() {
  return (
    <>
      <ContactsHeader />
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f9fafb' }}>
        <ContactsPage />
      </div>
    </>
  )
}

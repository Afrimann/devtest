'use client'

import HeaderActions from './HeaderActions'
import PageBreadcrumb from './PageBreadcrumb'

export default function ContactsHeader() {
  return (
    <header
      className="hidden md:flex items-center justify-between px-4 py-3 bg-white border-b shrink-0"
      style={{ borderColor: '#e5e5e5', height: 60 }}
    >
      <PageBreadcrumb page="Contacts" />
      <HeaderActions />
    </header>
  )
}

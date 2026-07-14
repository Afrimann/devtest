import type { Contact } from '@/lib/types/contact.types'

const CONTACT_CSV_COLUMNS: { header: string; get: (c: Contact) => string }[] = [
  { header: 'First Name', get: (c) => c.firstName ?? '' },
  { header: 'Last Name', get: (c) => c.lastName ?? '' },
  { header: 'Email', get: (c) => c.email ?? '' },
  { header: 'Phone', get: (c) => c.phone ?? '' },
  { header: 'Stage', get: (c) => c.stage ?? '' },
  { header: 'Source', get: (c) => c.source ?? '' },
  { header: 'Evangelist', get: (c) => c.evangelist ?? '' },
  { header: 'Address', get: (c) => c.address ?? '' },
  { header: 'City', get: (c) => c.city ?? '' },
  { header: 'State', get: (c) => c.state ?? '' },
  { header: 'Zip', get: (c) => c.zip ?? '' },
  { header: 'Country', get: (c) => c.country ?? '' },
  { header: 'Created At', get: (c) => (c.createdAt ? new Date(c.createdAt).toISOString() : '') },
]

function escapeCSVCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function contactsToCSV(contacts: Contact[]): string {
  const header = CONTACT_CSV_COLUMNS.map((col) => escapeCSVCell(col.header)).join(',')
  const rows = contacts.map((contact) =>
    CONTACT_CSV_COLUMNS.map((col) => escapeCSVCell(col.get(contact))).join(','),
  )
  return [header, ...rows].join('\r\n')
}

export function downloadCSV(filename: string, csvContent: string): void {
  const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

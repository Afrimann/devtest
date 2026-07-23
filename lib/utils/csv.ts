import type { Contact, CreateContactRequest } from '@/lib/types/contact.types'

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

export const IMPORT_REQUIRED_HEADERS = ['first name', 'last name', 'number']
export const IMPORT_OPTIONAL_HEADERS = ['address', 'email', 'city', 'state', 'zip', 'country']

const IMPORT_HEADER_FIELD_MAP: Record<string, keyof CreateContactRequest> = {
  'first name': 'firstName',
  'last name': 'lastName',
  number: 'phone',
  address: 'address',
  email: 'email',
  city: 'city',
  state: 'state',
  zip: 'zip',
  country: 'country',
}

export function titleCaseHeader(header: string): string {
  return header.replace(/\b\w/g, (c) => c.toUpperCase())
}

// Splits a single CSV line into cells, honoring double-quoted fields that may
// contain commas or escaped ("") quotes. Row splitting stays newline-based,
// so a quoted field spanning multiple lines is not supported.
function parseCSVLine(line: string): string[] {
  const values: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      values.push(current)
      current = ''
    } else {
      current += char
    }
  }
  values.push(current)
  return values
}

export interface ParsedContactsCSV {
  missingRequiredHeaders: string[]
  contacts: CreateContactRequest[]
}

export function parseContactsCSV(text: string): ParsedContactsCSV {
  const lines = text.split(/\r\n|\r|\n/).filter((line) => line.trim().length > 0)
  const [headerLine, ...dataLines] = lines
  const headers = parseCSVLine(headerLine ?? '').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase())

  const missingRequiredHeaders = IMPORT_REQUIRED_HEADERS.filter((required) => !headers.includes(required))

  const contacts: CreateContactRequest[] = dataLines.map((line) => {
    const values = parseCSVLine(line)
    const contact: Partial<CreateContactRequest> = {}
    headers.forEach((header, index) => {
      const field = IMPORT_HEADER_FIELD_MAP[header]
      const value = values[index]?.trim()
      if (field && value) contact[field] = value
    })
    return { firstName: '', ...contact } as CreateContactRequest
  })

  return { missingRequiredHeaders, contacts }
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

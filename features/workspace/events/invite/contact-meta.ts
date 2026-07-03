import type { Contact, ContactStage } from '@/lib/types/contact.types'

export function getContactStage(contact: Contact): ContactStage {
  return (contact as Contact & { stage?: ContactStage }).stage ?? 'New Contact'
}

export function getContactEvangelist(contact: Contact): string | undefined {
  return (contact as Contact & { evangelist?: string }).evangelist
}

export function getContactName(contact: Contact): string {
  return [contact.firstName, contact.lastName].filter(Boolean).join(' ')
}

import type { Contact } from '@/lib/types/contact.types'

export function canActOnContact(
  contact: Contact,
  opts: { isOwner: boolean; currentMemberId?: string },
): boolean {
  if (opts.isOwner) return true
  if (!contact.assignedMemberId) return true
  return contact.assignedMemberId === opts.currentMemberId
}

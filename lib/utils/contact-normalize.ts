import type { WorkspaceMember } from '@/lib/types/team.types'
import { STATUS_TO_STAGE } from '@/lib/types/contact.types'
import type { Contact, ContactDto } from '@/lib/types/contact.types'

export function normalizeContact(dto: ContactDto, members: WorkspaceMember[]): Contact {
  const { status, assignedMemberId, ...rest } = dto
  const assignedMember = assignedMemberId ? members.find((m) => m.id === assignedMemberId) : undefined

  return {
    ...rest,
    assignedMemberId: assignedMemberId ?? undefined,
    stage: STATUS_TO_STAGE[status] ?? 'New Contact',
    evangelist: assignedMember?.username || assignedMember?.email,
    eventName: rest.event?.name ?? rest.eventName,
  }
}

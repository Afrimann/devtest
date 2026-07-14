import type { ApiPermission } from '@/lib/types/team.types'

export function canActOnEvent(
  opts: { isOwner: boolean; permissions: ApiPermission[] },
  action: 'create' | 'update' | 'delete',
): boolean {
  if (opts.isOwner) return true
  // Any workspace member can create an event per the Events spec.
  if (action === 'create') return true
  const permission: ApiPermission = action === 'update' ? 'EVENT_UPDATE' : 'EVENT_DELETE'
  return opts.permissions.includes(permission)
}

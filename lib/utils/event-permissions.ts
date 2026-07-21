import type { ApiPermission } from '@/lib/types/team.types'
import type { Event } from '@/lib/types/event.types'

// Matches the documented rule for update/delete: only the creator, workspace
// owner, or a member with EVENT_OVERRIDE may act. Create has no such
// restriction, so it's gated like every other create action in the app.
export function canActOnEvent(
  event: Event | undefined,
  opts: { isOwner: boolean; currentUserId?: string; permissions: ApiPermission[] },
  action: 'create' | 'update' | 'delete',
): boolean {
  if (action === 'create') {
    return opts.isOwner || opts.permissions.includes('EVENT_CREATE')
  }
  if (opts.isOwner || opts.permissions.includes('EVENT_OVERRIDE')) return true
  return !!event && !!opts.currentUserId && event.createdByUserId === opts.currentUserId
}

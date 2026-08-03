import type { TeamMemberAnalytics } from '@/lib/types/analytics.types'

/**
 * `username` is nullable on the API, so fall back to the local part of the
 * email rather than rendering an empty label.
 */
export function memberDisplayName(member: Pick<TeamMemberAnalytics, 'username' | 'email'>): string {
  return member.username || member.email.split('@')[0]
}

/**
 * Shared by the team-analytics page and the dashboard's team card so both
 * charts rank members identically.
 */
export function topMembersByContactsCreated(
  members: TeamMemberAnalytics[],
  limit: number,
): { name: string; contacts: number }[] {
  return [...members]
    .sort((a, b) => b.metrics.contactsCreated - a.metrics.contactsCreated)
    .slice(0, limit)
    .map((m) => ({ name: memberDisplayName(m), contacts: m.metrics.contactsCreated }))
}

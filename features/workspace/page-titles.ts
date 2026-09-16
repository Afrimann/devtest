/**
 * Single source of truth for workspace route → page title.
 *
 * Consumed by:
 *  - WorkspaceShell (mobile header title)
 *  - WorkspaceHeader (desktop breadcrumb)
 *  - each route file's `metadata.title` (browser tab), which must stay in
 *    sync with these values — the root layout template appends
 *    "| HarvestTrack".
 *
 * Titles match the in-page <h1> where one exists (Events, Help Centre,
 * the analytics pages, Profile & settings) and the sidebar label otherwise.
 */
export const WORKSPACE_PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  contacts: 'Contacts',
  team: 'Team',
  'care-cadences': 'Care Cadences',
  events: 'Events',
  tasks: 'Tasks',
  qr: 'QR',
  'qr-analytics': 'QR Analytics',
  'pipeline-analytics': 'Pipeline Analytics',
  'team-analytics': 'Team Analytics',
  pipeline: 'Pipeline',
  billing: 'Billing',
  profile: 'Profile & settings',
  'workspace-settings': 'Workspace Settings',
  help: 'Help Centre',
  support: 'Support',
  more: 'More',
}

/** Title for a workspace pathname's section segment (`/{wsId}/{section}/…`). */
export function workspacePageTitle(pathname: string): string {
  const section = pathname.split('/').filter(Boolean)[1] ?? 'dashboard'
  return WORKSPACE_PAGE_TITLES[section] ?? 'Dashboard'
}

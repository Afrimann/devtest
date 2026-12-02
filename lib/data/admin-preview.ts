import type { WaitlistListResponse, WaitlistQueryParams } from '@/lib/types/admin.types'

export const ADMIN_PREVIEW_METRICS = {
  workspaces: { value: '1,284', delta: '+12.8%', detail: 'vs. last month' },
  users: { value: '8,492', delta: '+8.4%', detail: 'vs. last month' },
  contacts: { value: '126,840', delta: '+18.2%', detail: 'vs. last month' },
  waitlist: { value: '248', delta: '+32 this month', detail: 'across 18 countries' },
}

export const ADMIN_PREVIEW_GROWTH = [
  { month: 'Jan', workspaces: 68, users: 382 },
  { month: 'Feb', workspaces: 74, users: 421 },
  { month: 'Mar', workspaces: 89, users: 502 },
  { month: 'Apr', workspaces: 96, users: 548 },
  { month: 'May', workspaces: 104, users: 618 },
  { month: 'Jun', workspaces: 112, users: 681 },
  { month: 'Jul', workspaces: 124, users: 722 },
  { month: 'Aug', workspaces: 132, users: 764 },
  { month: 'Sep', workspaces: 143, users: 803 },
  { month: 'Oct', workspaces: 156, users: 846 },
  { month: 'Nov', workspaces: 171, users: 912 },
  { month: 'Dec', workspaces: 184, users: 978 },
]

export const ADMIN_PREVIEW_ACTIVITY = [
  {
    id: 'activity-001',
    actor: 'Avery Morgan',
    action: 'updated the plan for',
    target: 'New Hope Community',
    time: '12 minutes ago',
  },
  {
    id: 'activity-002',
    actor: 'System',
    action: 'sent the December platform update to',
    target: '1,284 workspaces',
    time: '1 hour ago',
  },
  {
    id: 'activity-003',
    actor: 'Jordan Lee',
    action: 'added a workspace to the pilot program:',
    target: 'Harborlight Fellowship',
    time: 'Yesterday',
  },
]

export const ADMIN_PREVIEW_CONTACT_SOURCES = [
  { name: 'QR code', value: 58 },
  { name: 'Manual entry', value: 24 },
  { name: 'Event', value: 12 },
  { name: 'Import', value: 6 },
]

export const ADMIN_PREVIEW_CONTACT_TREND = [
  { month: 'Jan', total: 7200, qr: 4020 },
  { month: 'Feb', total: 8100, qr: 4640 },
  { month: 'Mar', total: 8600, qr: 4930 },
  { month: 'Apr', total: 9200, qr: 5290 },
  { month: 'May', total: 9700, qr: 5590 },
  { month: 'Jun', total: 10400, qr: 6030 },
  { month: 'Jul', total: 10800, qr: 6260 },
  { month: 'Aug', total: 11300, qr: 6550 },
  { month: 'Sep', total: 11600, qr: 6720 },
  { month: 'Oct', total: 11900, qr: 6900 },
  { month: 'Nov', total: 12100, qr: 7010 },
  { month: 'Dec', total: 12408, qr: 7196 },
]

export const ADMIN_PREVIEW_PIPELINE = [
  { stage: 'New', count: 18240, share: 14 },
  { stage: 'Following up', count: 39460, share: 31 },
  { stage: 'Connected', count: 31520, share: 25 },
  { stage: 'Joined church', count: 22580, share: 18 },
  { stage: 'Archived', count: 15040, share: 12 },
]

export const ADMIN_PREVIEW_TOP_WORKSPACES = [
  { name: 'New Hope', contacts: 1842 },
  { name: 'River City', contacts: 1430 },
  { name: 'Cedar Grove', contacts: 1206 },
  { name: 'Harborlight', contacts: 988 },
]

export const ADMIN_PREVIEW_WORKSPACES = [
  {
    id: 'ws-001',
    name: 'New Hope Community',
    owner: 'Avery Morgan',
    email: 'avery.morgan@example.com',
    region: 'Lagos, Nigeria',
    plan: 'Growth',
    members: 42,
    contacts: 1842,
    status: 'Active',
    createdAt: '2026-03-14',
  },
  {
    id: 'ws-002',
    name: 'River City Outreach',
    owner: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    region: 'Nairobi, Kenya',
    plan: 'Starter',
    members: 18,
    contacts: 734,
    status: 'Active',
    createdAt: '2026-05-02',
  },
  {
    id: 'ws-003',
    name: 'Harborlight Fellowship',
    owner: 'Taylor Reed',
    email: 'taylor.reed@example.com',
    region: 'Accra, Ghana',
    plan: 'Pilot',
    members: 11,
    contacts: 328,
    status: 'Pilot',
    createdAt: '2026-08-19',
  },
  {
    id: 'ws-004',
    name: 'Cedar Grove Network',
    owner: 'Casey Ellis',
    email: 'casey.ellis@example.com',
    region: 'Kampala, Uganda',
    plan: 'Growth',
    members: 29,
    contacts: 1206,
    status: 'Review',
    createdAt: '2026-09-11',
  },
  {
    id: 'ws-005',
    name: 'Open Door Mission',
    owner: 'Morgan Blake',
    email: 'morgan.blake@example.com',
    region: 'Abuja, Nigeria',
    plan: 'Starter',
    members: 8,
    contacts: 196,
    status: 'Active',
    createdAt: '2026-10-27',
  },
]

export const ADMIN_PREVIEW_USERS = [
  {
    id: 'user-001',
    name: 'Avery Morgan',
    email: 'avery.morgan@example.com',
    workspace: 'New Hope Community',
    role: 'Owner',
    status: 'Active',
    lastActive: 'Today, 9:42 AM',
  },
  {
    id: 'user-002',
    name: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    workspace: 'River City Outreach',
    role: 'Admin',
    status: 'Active',
    lastActive: 'Today, 8:16 AM',
  },
  {
    id: 'user-003',
    name: 'Taylor Reed',
    email: 'taylor.reed@example.com',
    workspace: 'Harborlight Fellowship',
    role: 'Owner',
    status: 'Invited',
    lastActive: 'Never',
  },
  {
    id: 'user-004',
    name: 'Casey Ellis',
    email: 'casey.ellis@example.com',
    workspace: 'Cedar Grove Network',
    role: 'Member',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    id: 'user-005',
    name: 'Morgan Blake',
    email: 'morgan.blake@example.com',
    workspace: 'Open Door Mission',
    role: 'Owner',
    status: 'Suspended',
    lastActive: 'Nov 24, 2026',
  },
]

export const ADMIN_PREVIEW_ANNOUNCEMENTS = [
  {
    id: 'announcement-001',
    title: 'December platform update',
    body: 'A short overview of recent improvements to follow-up workflows.',
    audience: 'All workspaces',
    status: 'Sent',
    recipients: 1284,
    updatedAt: '2026-12-01',
  },
  {
    id: 'announcement-002',
    title: 'Pilot feedback session',
    body: 'Join the product team for a guided feedback session next week.',
    audience: 'Pilot workspaces',
    status: 'Scheduled',
    recipients: 24,
    updatedAt: '2026-11-29',
  },
  {
    id: 'announcement-003',
    title: 'New QR analytics',
    body: 'A draft announcement about improved QR activity reporting.',
    audience: 'All workspaces',
    status: 'Draft',
    recipients: 0,
    updatedAt: '2026-11-26',
  },
]

export const ADMIN_PREVIEW_PILOTS = [
  {
    id: 'pilot-001',
    workspace: 'Harborlight Fellowship',
    contact: 'Taylor Reed',
    email: 'taylor.reed@example.com',
    startedAt: '2026-08-19',
    endsAt: '2027-02-19',
    activity: 'High',
    health: 'On track',
  },
  {
    id: 'pilot-002',
    workspace: 'Open Door Mission',
    contact: 'Morgan Blake',
    email: 'morgan.blake@example.com',
    startedAt: '2026-10-27',
    endsAt: '2027-04-27',
    activity: 'Medium',
    health: 'Needs check-in',
  },
  {
    id: 'pilot-003',
    workspace: 'Mountain View Outreach',
    contact: 'Robin Ellis',
    email: 'robin.ellis@example.com',
    startedAt: '2026-11-05',
    endsAt: '2027-05-05',
    activity: 'Low',
    health: 'At risk',
  },
]

export const ADMIN_PREVIEW_SERVICES = [
  { name: 'API', detail: 'api.harvesttrack.app', status: 'Operational', latency: '82 ms' },
  { name: 'Database', detail: 'Primary cluster', status: 'Operational', latency: '14 ms' },
  { name: 'Background jobs', detail: 'Queue workers', status: 'Operational', latency: '99.9%' },
  { name: 'Email delivery', detail: 'Transactional mail', status: 'Degraded', latency: '2.1 s' },
]

export const ADMIN_PREVIEW_LATENCY = [
  { time: '9:00', api: 78, database: 14 },
  { time: '9:10', api: 82, database: 13 },
  { time: '9:20', api: 74, database: 15 },
  { time: '9:30', api: 91, database: 17 },
  { time: '9:40', api: 83, database: 14 },
  { time: '9:50', api: 82, database: 14 },
]

export const ADMIN_PREVIEW_INCIDENTS = [
  {
    id: 'incident-001',
    title: 'Email delivery latency elevated',
    detail: 'Transactional email provider response times are above normal.',
    status: 'Monitoring',
    time: 'Today, 9:18 AM',
  },
  {
    id: 'incident-002',
    title: 'Queue processing recovered',
    detail: 'Background jobs returned to normal processing speed.',
    status: 'Resolved',
    time: 'Yesterday, 6:42 PM',
  },
]

export const ADMIN_PREVIEW_AUDIT_LOG = [
  {
    id: 'audit-001',
    actor: 'Avery Morgan',
    action: 'Updated workspace plan',
    target: 'New Hope Community',
    category: 'Workspace',
    time: 'Today, 9:42 AM',
    severity: 'Info',
  },
  {
    id: 'audit-002',
    actor: 'Jordan Lee',
    action: 'Suspended user',
    target: 'Morgan Blake',
    category: 'User access',
    time: 'Today, 8:16 AM',
    severity: 'Warning',
  },
  {
    id: 'audit-003',
    actor: 'System',
    action: 'Sent platform announcement',
    target: '1,284 workspaces',
    category: 'Communication',
    time: 'Yesterday, 4:03 PM',
    severity: 'Info',
  },
  {
    id: 'audit-004',
    actor: 'Avery Morgan',
    action: 'Added pilot workspace',
    target: 'Harborlight Fellowship',
    category: 'Pilot program',
    time: 'Nov 29, 2026',
    severity: 'Info',
  },
]

const PREVIEW_WAITLIST = [
  {
    id: "preview-waitlist-1",
    fullName: "Avery Morgan",
    email: "avery.morgan@example.com",
    createdAt: "2026-11-18T10:00:00.000Z",
    updatedAt: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "preview-waitlist-2",
    fullName: "Jordan Lee",
    email: "jordan.lee@example.com",
    createdAt: "2026-11-16T14:30:00.000Z",
    updatedAt: "2026-11-16T14:30:00.000Z",
  },
  {
    id: "preview-waitlist-3",
    fullName: "Taylor Reed",
    email: "taylor.reed@example.com",
    createdAt: "2026-11-12T08:15:00.000Z",
    updatedAt: "2026-11-12T08:15:00.000Z",
  },
]

export function getAdminPreviewWaitlist({
  page = 1,
  limit = 20,
  search,
}: WaitlistQueryParams = {}): WaitlistListResponse {
  const normalizedSearch = search?.trim().toLowerCase()
  const filtered = normalizedSearch
    ? PREVIEW_WAITLIST.filter(
        ({ fullName, email }) =>
          fullName.toLowerCase().includes(normalizedSearch) ||
          email.toLowerCase().includes(normalizedSearch),
      )
    : PREVIEW_WAITLIST

  const pageSize = Math.max(1, Math.floor(limit))
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages)
  const start = (currentPage - 1) * pageSize

  return {
    success: true,
    data: filtered.slice(start, start + pageSize),
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages,
    },
  }
}

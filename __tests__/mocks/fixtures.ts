import type { Workspace } from '@/lib/types/auth.types'
import type { User } from '@/lib/types/auth.types'
import type { Contact } from '@/lib/types/contact.types'
import type { WorkspaceMember } from '@/lib/types/team.types'

export const WORKSPACE_ID = 'ws-test-123'

export const WORKSPACE: Workspace = {
  id: WORKSPACE_ID,
  name: 'Test Church',
  ownerId: 'user-owner-1',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

export const OWNER_USER: User = {
  id: 'user-owner-1',
  email: 'pastor@church.org',
  username: 'pastor_john',
  emailVerified: '2024-01-01T00:00:00Z',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

export const RESTRICTED_USER: User = {
  id: 'user-member-2',
  email: 'member@church.org',
  username: 'member_jane',
  emailVerified: '2024-01-01T00:00:00Z',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

export const CONTACTS: Contact[] = [
  {
    id: 'c-1',
    workspaceId: WORKSPACE_ID,
    firstName: 'Alice',
    lastName: 'Smith',
    phone: '08012345678',
    stage: 'New Contact',
    source: 'MANUAL',
    evangelist: 'pastor_john',
    assignedMemberId: 'mem-1',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'c-2',
    workspaceId: WORKSPACE_ID,
    firstName: 'Bob',
    lastName: 'Jones',
    phone: '08087654321',
    stage: 'Contacted',
    source: 'QR',
    evangelist: 'lead_mary',
    assignedMemberId: 'mem-3',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
]

export const OWNER_MEMBER: WorkspaceMember = {
  id: 'mem-1',
  email: 'pastor@church.org',
  username: 'pastor_john',
  image: null,
  isOwner: true,
  permissions: [],
}

export const RESTRICTED_MEMBER: WorkspaceMember = {
  id: 'mem-2',
  email: 'member@church.org',
  username: 'member_jane',
  image: null,
  isOwner: false,
  permissions: ['CONTACT_READ'],
}

export const ALL_PERMISSIONS_MEMBER: WorkspaceMember = {
  id: 'mem-3',
  email: 'lead@church.org',
  username: 'lead_mary',
  image: null,
  isOwner: false,
  permissions: [
    'CONTACT_READ',
    'CONTACT_CREATE',
    'CONTACT_UPDATE',
    'CONTACT_DELETE',
    'MEMBER_READ',
    'MEMBER_INVITE',
  ],
}

import type { PreferredContactMethod } from './contact-invite.types'
import type { Event } from './event.types'

export type ContactStage =
  | 'New Contact'
  | 'Contacted'
  | 'Interested'
  | 'Discipleship'
  | 'Joined Church'

export type ContactSource = 'QR' | 'MANUAL' | 'IMPORT' | 'EVENT'

// Numeric lifecycle status used by PATCH /contacts/:id/status, in the same
// order as the pipeline stages above (1 = New Contact ... 5 = Joined Church).
export type ContactStatus = 1 | 2 | 3 | 4 | 5

export const STAGE_TO_STATUS: Record<ContactStage, ContactStatus> = {
  'New Contact': 1,
  'Contacted': 2,
  'Interested': 3,
  'Discipleship': 4,
  'Joined Church': 5,
}

export const STATUS_TO_STAGE: Record<ContactStatus, ContactStage> = {
  1: 'New Contact',
  2: 'Contacted',
  3: 'Interested',
  4: 'Discipleship',
  5: 'Joined Church',
}

export type ContactUserBrief = {
  id: string
  username: string | null
  email: string
  image: string | null
}

/** Lifecycle status change row — included on get-by-id contact responses. */
export type ContactStatusHistory = {
  id: string
  contactId: string
  fromStatus: ContactStatus | null
  toStatus: ContactStatus
  changedByUserId: string
  note: string | null
  createdAt: string
  changedBy: ContactUserBrief
}

// Raw contact shape as returned by the API (assignedMemberId + numeric
// status — no display name, no stage string). Repositories deal in this;
// hooks resolve it into the enriched `Contact` shape components consume.
export interface ContactDto {
  id: string
  workspaceId: string
  assignedMemberId?: string | null
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  country?: string
  city?: string
  state?: string
  zip?: string
  address?: string
  preferredContactMethod?: PreferredContactMethod
  status: ContactStatus
  source?: ContactSource
  eventId?: string
  eventName?: string
  event?: Event | null
  inviteId?: string | null
  lastActivityAt?: string
  statusEnteredAt?: string
  statusHistory?: ContactStatusHistory[]
  createdAt: string
  updatedAt: string
}

export interface Contact {
  id: string
  workspaceId: string
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  country?: string
  city?: string
  state?: string
  zip?: string
  address?: string
  preferredContactMethod?: PreferredContactMethod
  stage: ContactStage
  source?: ContactSource
  assignedMemberId?: string
  evangelist?: string
  eventId?: string
  eventName?: string
  event?: Event | null
  lastActivityAt?: string
  statusEnteredAt?: string
  statusHistory?: ContactStatusHistory[]
  createdAt: string
  updatedAt: string
}

export interface CreateContactRequest {
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  country?: string
  city?: string
  state?: string
  zip?: string
  address?: string
  eventId?: string
}

export interface ContactDtoResponse {
  data: ContactDto
}

export interface ContactDtoListResponse {
  data: ContactDto[]
  /** Total contacts matching the filters workspace-wide, not the length of `data` — drives server-side pagination. */
  totalRecords: number
}

export interface ContactsQueryParams {
  limit?: number
  offset?: number
  status?: ContactStatus
  q?: string
  careState?: 'due' | 'overdue'
  eventId?: string
}

export interface CreateContactResponse {
  data: Contact
}

export interface ContactsResponse {
  data: Contact[]
}

export interface UpdateContactStatusResponse {
  data: {
    id: string
    firstName: string
    lastName?: string
    status: ContactStatus
  }
}

export interface BatchCreateContactsRequest {
  contacts: CreateContactRequest[]
}

export interface BatchCreateContactsResponse {
  data: ContactDto[]
  createdCount: number
}

export interface BatchUpdateContactStatusRequest {
  contactIds: string[]
  status: ContactStatus
  note: string
}

export interface BatchUpdateContactStatusResponse {
  data: ContactDto[]
  updatedCount: number
}

export interface AssignContactsRequest {
  contactIds: string[]
  assignedMemberId: string
}

export interface AssignContactsResponse {
  data: ContactDto[]
  updatedCount: number
}

export type ContactActivityType =
  | 'CREATED'
  | 'UPDATED'
  | 'TOUCHED'
  | 'ASSIGNED'
  | 'STATUS_CHANGED'

export interface ContactActivity {
  id: string
  workspaceId: string
  contactId: string
  actorUserId: string | null
  type: ContactActivityType
  summary: string
  metadata: Record<string, unknown> | null
  createdAt: string
  actor: ContactUserBrief | null
}

export interface ContactActivitiesResponse {
  data: ContactActivity[]
  totalRecords: number
}

import { apiRequest } from '@/lib/api/api-client'
import type {
  AssignContactsResponse,
  BatchCreateContactsResponse,
  BatchUpdateContactStatusResponse,
  ContactActivitiesResponse,
  ContactDtoListResponse,
  ContactDtoResponse,
  ContactStatus,
  ContactsQueryParams,
  CreateContactRequest,
  BatchUpdateContactStatusRequest,
  UpdateContactStatusResponse,
} from '@/lib/types/contact.types'

function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

// The contacts table passes explicit limit/offset now, but callers needing workspace-wide aggregates (stage counts, CSV export) still want the full list.
export const FULL_LIST_LIMIT = 1000

export const contactRepository = {
  getContacts: (workspaceId: string, params: ContactsQueryParams = {}) =>
    apiRequest<ContactDtoListResponse>(
      `/api/workspaces/${workspaceId}/contacts${toQueryString({ limit: FULL_LIST_LIMIT, offset: 0, ...params })}`,
      { authenticated: true },
    ),

  getContactById: (workspaceId: string, contactId: string) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, { authenticated: true }),

  createContact: (workspaceId: string, data: CreateContactRequest) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts`, {
    method: 'POST',
      body: data,
      authenticated: true,
    }),

  updateContact: (workspaceId: string, contactId: string, data: Partial<CreateContactRequest>) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, {
      method: 'PATCH',
      body: data,
      authenticated: true,
    }),

  removeContact: (workspaceId: string, contactId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, {
      method: 'DELETE',
      authenticated: true,
    }),

  updateContactStatus: (workspaceId: string, contactId: string, status: ContactStatus, note: string) =>
    apiRequest<UpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/status`, {
      method: 'PATCH',
      body: { status, note },
      authenticated: true,
    }),

  batchCreateContacts: (workspaceId: string, contacts: CreateContactRequest[]) =>
    apiRequest<BatchCreateContactsResponse>(`/api/workspaces/${workspaceId}/contacts/batch`, {
      method: 'POST',
      body: { contacts },
      authenticated: true,
    }),

  batchUpdateContactStatus: (workspaceId: string, request: BatchUpdateContactStatusRequest) =>
    apiRequest<BatchUpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/batch/status`, {
      method: 'PATCH',
      body: request,
      authenticated: true,
    }),

  touchContact: (workspaceId: string, contactId: string) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/touch`, {
      method: 'POST',
      authenticated: true,
    }),

  assignContacts: (workspaceId: string, contactIds: string[], assignedMemberId: string) =>
    apiRequest<AssignContactsResponse>(`/api/workspaces/${workspaceId}/contacts/batch/assign`, {
      method: 'PATCH',
      body: { contactIds, assignedMemberId },
      authenticated: true,
    }),

  getActivities: (workspaceId: string, contactId: string, params: { limit?: number; offset?: number } = {}) =>
    apiRequest<ContactActivitiesResponse>(
      `/api/workspaces/${workspaceId}/contacts/${contactId}/activities${toQueryString(params)}`,
      { authenticated: true },
    ),
}

import { apiRequest } from '@/lib/api/api-client'
import type {
  BatchCreateContactsResponse,
  BatchUpdateContactStatusResponse,
  ContactDtoListResponse,
  ContactDtoResponse,
  ContactStatus,
  CreateContactRequest,
  UpdateContactStatusResponse,
} from '@/lib/types/contact.types'

export const contactRepository = {
  getContacts: (workspaceId: string, token: string) =>
    apiRequest<ContactDtoListResponse>(`/api/workspaces/${workspaceId}/contacts`, { token }),

  getContactById: (workspaceId: string, contactId: string, token: string) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, { token }),

  createContact: (workspaceId: string, data: CreateContactRequest, token: string) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts`, {
      method: 'POST',
      body: data,
      token,
    }),

  updateContact: (workspaceId: string, contactId: string, data: Partial<CreateContactRequest>, token: string) =>
    apiRequest<ContactDtoResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, {
      method: 'PATCH',
      body: data,
      token,
    }),

  removeContact: (workspaceId: string, contactId: string, token: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/contacts/${contactId}`, {
      method: 'DELETE',
      token,
    }),

  updateContactStatus: (workspaceId: string, contactId: string, status: ContactStatus, token: string) =>
    apiRequest<UpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),

  batchCreateContacts: (workspaceId: string, contacts: CreateContactRequest[], token: string) =>
    apiRequest<BatchCreateContactsResponse>(`/api/workspaces/${workspaceId}/contacts/batch`, {
      method: 'POST',
      body: { contacts },
      token,
    }),

  batchUpdateContactStatus: (workspaceId: string, contactIds: string[], status: ContactStatus, token: string) =>
    apiRequest<BatchUpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/batch/status`, {
      method: 'PATCH',
      body: { contactIds, status },
      token,
    }),
}

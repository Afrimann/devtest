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
  getContacts: (workspaceId: string) =>
    apiRequest<ContactDtoListResponse>(`/api/workspaces/${workspaceId}/contacts`, { authenticated: true }),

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

  updateContactStatus: (workspaceId: string, contactId: string, status: ContactStatus) =>
    apiRequest<UpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/status`, {
      method: 'PATCH',
      body: { status },
      authenticated: true,
    }),

  batchCreateContacts: (workspaceId: string, contacts: CreateContactRequest[]) =>
    apiRequest<BatchCreateContactsResponse>(`/api/workspaces/${workspaceId}/contacts/batch`, {
      method: 'POST',
      body: { contacts },
      authenticated: true,
    }),

  batchUpdateContactStatus: (workspaceId: string, contactIds: string[], status: ContactStatus) =>
    apiRequest<BatchUpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/batch/status`, {
      method: 'PATCH',
      body: { contactIds, status },
      authenticated: true,
    }),
}

import { apiRequest } from '@/lib/api/api-client'
import type {
  ContactDtoListResponse,
  ContactDtoResponse,
  ContactStatus,
  CreateContactRequest,
  ImportContactsResponse,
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

  importContacts: (workspaceId: string, file: File, token: string, eventId?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (eventId) formData.append('eventId', eventId)
    return apiRequest<ImportContactsResponse>(`/api/workspaces/${workspaceId}/contacts/import`, {
      method: 'POST',
      body: formData,
      token,
    })
  },

  updateContactStatus: (workspaceId: string, contactId: string, status: ContactStatus, token: string) =>
    apiRequest<UpdateContactStatusResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),
}

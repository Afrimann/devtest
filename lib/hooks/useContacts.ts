'use client'

import { useCallback, useMemo } from 'react'
import { useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { toast } from 'sonner'
import { contactRepository, FULL_LIST_LIMIT } from '@/lib/repositories/contact.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useUIStore } from '@/lib/stores/ui.store'
import { useMembers } from '@/lib/hooks/useTeams'
import { normalizeContact } from '@/lib/utils/contact-normalize'
import { STAGE_TO_STATUS, STATUS_TO_STAGE } from '@/lib/types/contact.types'
import type { CreateContactRequest, ContactStage, ContactsQueryParams } from '@/lib/types/contact.types'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'

export function useContact(contactId: string, workspaceId: string) {
  const { data: membersData } = useMembers(workspaceId)
  const members = useMemo(() => membersData?.data ?? [], [membersData])

  const query = useQuery({
    queryKey: ['contacts', workspaceId, contactId],
    queryFn: () => contactRepository.getContactById(workspaceId, contactId),
    enabled: !!workspaceId && !!contactId,
    staleTime: 2 * 60 * 1000,
  })

  const data = useMemo(
    () => (query.data ? { data: normalizeContact(query.data.data, members) } : undefined),
    [query.data, members],
  )

  return { ...query, data }
}

// Pass limit/offset for server-side pagination (the table does); omit for the workspace-wide list used by stage counts and CSV export.
export function useContacts(filters: ContactsQueryParams = {}) {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { data: membersData } = useMembers(workspace?.id)
  const members = useMemo(() => membersData?.data ?? [], [membersData])

  const query = useQuery({
    queryKey: ['contacts', workspace?.id, filters],
    queryFn: () => contactRepository.getContacts(workspace!.id, filters),
    enabled: !!workspace?.id,
    staleTime: 2 * 60 * 1000,
    placeholderData: keepPreviousData,
  })

  const data = useMemo(
    () =>
      query.data
        ? {
            data: query.data.data.map((dto) => normalizeContact(dto, members)),
            // Grand total for the active filters — drives the page count.
            totalRecords: query.data.totalRecords,
          }
        : undefined,    
    [query.data, members],
  )

  return { ...query, data }
}

// Fetches every contact matching the filters, ignoring the table's page window — CSV export needs the whole filtered set, not just one page.
export function useFetchAllContacts() {
  const workspaceId = useWorkspaceStore((state) => state.workspace?.id)
  const queryClient = useQueryClient()
  const { data: membersData } = useMembers(workspaceId)
  const members = useMemo(() => membersData?.data ?? [], [membersData])

  return useCallback(
    async (filters: Pick<ContactsQueryParams, 'q' | 'status' | 'careState'> = {}) => {
      if (!workspaceId) return []
      const params = { ...filters, limit: FULL_LIST_LIMIT, offset: 0 }
      const response = await queryClient.fetchQuery({
        queryKey: ['contacts', workspaceId, params],
        queryFn: () => contactRepository.getContacts(workspaceId, params),
        staleTime: 2 * 60 * 1000,
      })
      return response.data.map((dto) => normalizeContact(dto, members))
    },
    [workspaceId, queryClient, members],
  )
}

export function useCreateContact() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const closeContactModal = useUIStore((state) => state.closeContactModal)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateContactRequest) => contactRepository.createContact(workspace!.id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      const name = [response.data.firstName, response.data.lastName].filter(Boolean).join(' ')
      toast.success(`${name} added to contacts.`)
      closeContactModal()
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not add contact. Please try again.'))
    },
  })
}

export function useUpdateContact() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const closeEditContact = useUIStore((state) => state.closeEditContact)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateContactRequest> }) =>
      contactRepository.updateContact(workspace!.id, id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      const name = [response.data.firstName, response.data.lastName].filter(Boolean).join(' ')
      toast.success(`${name} updated.`)
      closeEditContact()
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update contact. Please try again.'))
    },
  })
}

export function useUpdateContactStatus() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, stage, note }: { id: string; stage: ContactStage; note: string }) =>
      contactRepository.updateContactStatus(workspace!.id, id, STAGE_TO_STATUS[stage], note),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id, response.data.id] })
      queryClient.invalidateQueries({ queryKey: ['contact-activities', workspace?.id] })
      const name = [response.data.firstName, response.data.lastName].filter(Boolean).join(' ')
      toast.success(`${name} moved to ${STATUS_TO_STAGE[response.data.status]}.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update contact stage. Please try again.'))
    },
  })
}

export function useDeleteContact(workspaceId?: string) {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const wsId = workspaceId ?? workspace?.id
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contactId: string) => contactRepository.removeContact(wsId!, contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', wsId] })
      toast.success('Contact deleted.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not delete contact. Please try again.'))
    },
  })
}

export function useBatchCreateContacts() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contacts: CreateContactRequest[]) => contactRepository.batchCreateContacts(workspace!.id, contacts),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      toast.success(`${response.createdCount} contact${response.createdCount !== 1 ? 's' : ''} added.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not add contacts. Please try again.'))
    },
  })
}

export function useBatchUpdateContactStatus() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ contactIds, stage, note }: { contactIds: string[]; stage: ContactStage; note: string }) =>
      contactRepository.batchUpdateContactStatus(workspace!.id, {
        contactIds,
        status: STAGE_TO_STATUS[stage],
        note,
      }),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      toast.success(
        `${response.updatedCount} contact${response.updatedCount !== 1 ? 's' : ''} moved to ${variables.stage}.`,
      )
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update contact stages. Please try again.'))
    },
  })
}

export function useBulkDeleteContacts() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contactIds: string[]) =>
      Promise.allSettled(contactIds.map((id) => contactRepository.removeContact(workspace!.id, id))),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
    },
    onSuccess: (results, variables) => {
      const failed = results.filter((r) => r.status === 'rejected').length
      const succeeded = variables.length - failed
      if (failed > 0 && succeeded > 0) {
        toast.warning(`${succeeded} deleted, ${failed} could not be removed.`)
      } else if (failed > 0) {
        toast.error('Could not delete contacts. Please try again.')
      } else {
        toast.success(`${variables.length} contact${variables.length !== 1 ? 's' : ''} deleted.`)
      }
    },
  })
}

export function useAssignContacts() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ contactIds, assignedMemberId }: { contactIds: string[]; assignedMemberId: string }) =>
      contactRepository.assignContacts(workspace!.id, contactIds, assignedMemberId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      // Reassignment shows up as a new activity entry — refresh any open detail page's timeline too.
      queryClient.invalidateQueries({ queryKey: ['contact-activities', workspace?.id] })
      toast.success(
        `${response.updatedCount} contact${response.updatedCount !== 1 ? 's' : ''} assigned.`,
      )
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not assign contact. Please try again.'))
    },
  })
}

const ACTIVITIES_PAGE_SIZE = 20

// "Load more" pagination for a contact's activity timeline, newest first.
export function useContactActivities(workspaceId: string | undefined, contactId: string | undefined) {
  const query = useInfiniteQuery({
    queryKey: ['contact-activities', workspaceId, contactId],
    queryFn: ({ pageParam }) =>
      contactRepository.getActivities(workspaceId!, contactId!, {
        limit: ACTIVITIES_PAGE_SIZE,
        offset: pageParam,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < ACTIVITIES_PAGE_SIZE) return undefined
      return allPages.reduce((sum, page) => sum + page.data.length, 0)
    },
    enabled: !!workspaceId && !!contactId,
    staleTime: 60 * 1000,
  })

  const activities = useMemo(
    () => query.data?.pages.flatMap((page) => page.data) ?? [],
    [query.data],
  )

  return { ...query, activities }
}

export function useTouchContact() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contactId: string) => contactRepository.touchContact(workspace!.id, contactId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['contacts', workspace?.id] })
      queryClient.invalidateQueries({ queryKey: ['care-summary', workspace?.id] })
      const name = [response.data.firstName, response.data.lastName].filter(Boolean).join(' ')
      toast.success(`${name || 'Contact'} marked as touched.`)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not log contact touch. Please try again.'))
    },
  })
}

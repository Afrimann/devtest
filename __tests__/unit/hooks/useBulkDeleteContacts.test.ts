import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useQueryClient } from '@tanstack/react-query'
import { useBulkDeleteContacts, useContacts } from '@/lib/hooks/useContacts'
import { createWrapper, seedOwnerSession, resetStores } from '../../utils'
import { server } from '../../mocks/server'
import { http, HttpResponse } from 'msw'
import { WORKSPACE_ID } from '../../mocks/fixtures'

// Same-origin: apiRequest issues relative requests through the rewrite.
const BASE = ''

describe('useBulkDeleteContacts', () => {
  beforeEach(() => seedOwnerSession())
  afterEach(() => resetStores())

  it('invalidates the contacts cache even when all deletes succeed', async () => {
    const wrapper = createWrapper()
    let invalidateSpy: ReturnType<typeof vi.fn> | null = null

    // Capture the queryClient to spy on invalidateQueries
    const { result: clientResult } = renderHook(() => useQueryClient(), { wrapper })
    invalidateSpy = vi.spyOn(clientResult.current, 'invalidateQueries')

    const { result } = renderHook(() => useBulkDeleteContacts(), { wrapper })

    await act(async () => {
      result.current.mutate(['c-1', 'c-2'])
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['contacts', WORKSPACE_ID] }),
    )
  })

  it('still invalidates the cache when some deletes fail (partial failure)', async () => {
    // First contact delete succeeds, second returns 500
    server.use(
      http.delete(
        `${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/c-1`,
        () => new HttpResponse(null, { status: 204 }),
      ),
      http.delete(
        `${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/c-2`,
        () => HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    )

    const wrapper = createWrapper()
    const { result: clientResult } = renderHook(() => useQueryClient(), { wrapper })
    const invalidateSpy = vi.spyOn(clientResult.current, 'invalidateQueries')

    const { result } = renderHook(() => useBulkDeleteContacts(), { wrapper })

    await act(async () => {
      result.current.mutate(['c-1', 'c-2'])
    })

    // onSettled fires regardless of outcome
    await waitFor(() => !result.current.isPending)
    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['contacts', WORKSPACE_ID] }),
    )
  })

  it('reports success when all deletes succeed', async () => {
    const { result } = renderHook(() => useBulkDeleteContacts(), {
      wrapper: createWrapper(),
    })

    await act(async () => {
      result.current.mutate(['c-1', 'c-2'])
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    // No error state
    expect(result.current.error).toBeNull()
  })

  it('contacts list re-fetches after bulk delete', async () => {
    const wrapper = createWrapper()

    // Pre-load the contacts query
    const { result: contactsResult } = renderHook(() => useContacts(), { wrapper })
    await waitFor(() => expect(contactsResult.current.isSuccess).toBe(true))
    expect(contactsResult.current.data?.data).toHaveLength(2)

    // Now override the endpoint to return an empty list (simulating deletion)
    server.use(
      http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, () =>
        HttpResponse.json({ data: [] }),
      ),
    )

    const { result: deleteResult } = renderHook(() => useBulkDeleteContacts(), { wrapper })

    await act(async () => {
      deleteResult.current.mutate(['c-1', 'c-2'])
    })

    // After cache invalidation, contacts should refetch and return empty
    await waitFor(() =>
      expect(contactsResult.current.data?.data).toHaveLength(0),
    )
  })
})

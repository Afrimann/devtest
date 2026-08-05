import { describe, it, expect, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useSession } from '@/lib/hooks/useAuth'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { createWrapper, resetStores } from '../../utils'
import { OWNER_USER, WORKSPACE } from '../../mocks/fixtures'
import { server } from '../../mocks/server'
import type { SessionUser } from '@/lib/types/auth.types'

// Same-origin: apiRequest issues relative requests through the rewrite.
const BASE = ''

// What GET /api/auth/session returns for the owner — the subset of the
// profile the backend exposes on the session endpoint.
const SESSION_OWNER: SessionUser = {
  id: OWNER_USER.id,
  email: OWNER_USER.email,
  username: OWNER_USER.username,
  image: null,
  emailVerified: OWNER_USER.emailVerified,
}

function mockSession(user: SessionUser) {
  server.use(http.get(`${BASE}/api/auth/session`, () => HttpResponse.json({ data: user })))
}

describe('useSession user-store hydration', () => {
  afterEach(() => resetStores())

  it('hydrates an empty user store from the session (OAuth landing)', async () => {
    mockSession(SESSION_OWNER)
    useUserStore.setState({ user: null })

    const { result } = renderHook(() => useSession(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    await waitFor(() => expect(useUserStore.getState().user?.id).toBe(OWNER_USER.id))
    expect(useUserStore.getState().user?.username).toBe(OWNER_USER.username)
  })

  it('keeps the richer stored profile when the session belongs to the same user', async () => {
    mockSession(SESSION_OWNER)
    const richProfile = { ...OWNER_USER, fullName: 'Pastor John', phoneNumber: '08011112222' }
    useUserStore.setState({ user: richProfile })

    const { result } = renderHook(() => useSession(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(useUserStore.getState().user).toEqual(richProfile)
  })

  it('replaces the stored user and clears stale state when a different account signs in', async () => {
    mockSession({ ...SESSION_OWNER, id: 'user-other-9', email: 'other@church.org', username: 'other' })
    useUserStore.setState({ user: OWNER_USER })
    useWorkspaceStore.setState({ workspace: WORKSPACE })

    const { result } = renderHook(() => useSession(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    await waitFor(() => expect(useUserStore.getState().user?.id).toBe('user-other-9'))
    expect(useWorkspaceStore.getState().workspace).toBeNull()
  })
})

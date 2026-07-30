import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useUserStore } from '@/lib/stores/user.store'
import { createWrapper, seedOwnerSession, resetStores } from '../../utils'
import { RESTRICTED_USER, RESTRICTED_MEMBER } from '../../mocks/fixtures'
import { server } from '../../mocks/server'
import { http, HttpResponse } from 'msw'
import { WORKSPACE_ID } from '../../mocks/fixtures'

// Same-origin: apiRequest issues relative requests through the rewrite.
const BASE = ''

describe('useCurrentMember', () => {
  beforeEach(() => seedOwnerSession())
  afterEach(() => resetStores())

  it('returns isLoading: true on the first render before members are fetched', () => {
    const { result } = renderHook(() => useCurrentMember(), {
      wrapper: createWrapper(),
    })
    expect(result.current.isLoading).toBe(true)
    expect(result.current.member).toBeUndefined()
  })

  it('resolves the current member as the owner after data loads', async () => {
    const { result } = renderHook(() => useCurrentMember(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.member).toBeDefined()
    expect(result.current.member?.email).toBe('pastor@church.org')
    expect(result.current.member?.isOwner).toBe(true)
  })

  it('resolves to a restricted member when a non-owner is logged in', async () => {
    // Switch user to the restricted member
    useUserStore.setState({ user: RESTRICTED_USER })

    // Override the members endpoint to only return the restricted member
    server.use(
      http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/members`, () =>
        HttpResponse.json({ data: [RESTRICTED_MEMBER] }),
      ),
    )

    const { result } = renderHook(() => useCurrentMember(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.member?.email).toBe('member@church.org')
    expect(result.current.member?.isOwner).toBe(false)
    expect(result.current.member?.permissions).toContain('CONTACT_READ')
  })

  it('returns member: undefined when the user is not in the members list', async () => {
    // User email doesn't match any member
    useUserStore.setState({
      user: { ...RESTRICTED_USER, email: 'stranger@other.org' },
    })

    const { result } = renderHook(() => useCurrentMember(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.member).toBeUndefined()
  })
})

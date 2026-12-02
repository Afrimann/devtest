import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import {
  AdminPreviewProvider,
  useAdminPreviewRoute,
} from '@/lib/providers/AdminPreviewProvider'
import { getAdminPreviewWaitlist } from '@/lib/data/admin-preview'
import { useAdminGate, useWaitlist } from '@/lib/hooks/useAdmin'
import { useSession } from '@/lib/hooks/useAuth'
import { adminRepository } from '@/lib/repositories/admin.repository'
import { authRepository } from '@/lib/repositories/auth.repository'
import { createWrapper } from '../../utils'

function createPreviewWrapper() {
  const QueryWrapper = createWrapper()
  return function PreviewWrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryWrapper>
        <AdminPreviewProvider previewMode>{children}</AdminPreviewProvider>
      </QueryWrapper>
    )
  }
}

describe('admin preview mode', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    window.history.replaceState(null, '', '/')
  })

  it('filters fixture rows and paginates without accessing live data', () => {
    const result = getAdminPreviewWaitlist({ search: 'JORDAN', page: 1, limit: 1 })

    expect(result.data).toHaveLength(1)
    expect(result.data[0].email).toBe('jordan.lee@example.com')
    expect(result.pagination).toEqual({
      page: 1,
      limit: 1,
      total: 1,
      totalPages: 1,
    })
  })

  it('loads fixture waitlist data without calling the admin API', async () => {
    const getWaitlist = vi
      .spyOn(adminRepository, 'getWaitlist')
      .mockRejectedValue(new Error('Preview must not call the admin API'))

    const { result } = renderHook(() => useWaitlist(), {
      wrapper: createPreviewWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toHaveLength(3)
    expect(getWaitlist).not.toHaveBeenCalled()
  })

  it('skips the workspace session endpoint in preview mode', async () => {
    const session = vi
      .spyOn(authRepository, 'session')
      .mockRejectedValue(new Error('Preview must not check workspace auth'))

    const { result } = renderHook(() => useAdminGate(true), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isReady).toBe(true))
    expect(session).not.toHaveBeenCalled()
  })

  it('disables the global workspace-session query on the dev preview route', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    window.history.replaceState(null, '', '/admin?preview=1')
    const session = vi
      .spyOn(authRepository, 'session')
      .mockRejectedValue(new Error('Preview must not check workspace auth'))

    const { result } = renderHook(
      () => {
        const previewMode = useAdminPreviewRoute()
        const query = useSession({ enabled: previewMode === false })
        return { previewMode, query }
      },
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.previewMode).toBe(true))
    expect(session).not.toHaveBeenCalled()
  })

  it('allows a production preview only when explicitly enabled', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_ADMIN_PREVIEW_ENABLED', 'true')
    window.history.replaceState(null, '', '/admin?preview=1')

    const { result } = renderHook(() => useAdminPreviewRoute())

    expect(result.current).toBe(true)
  })

  it('keeps production preview disabled by default', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_ADMIN_PREVIEW_ENABLED', '')
    window.history.replaceState(null, '', '/admin?preview=1')

    const { result } = renderHook(() => useAdminPreviewRoute())

    expect(result.current).toBe(false)
  })
})

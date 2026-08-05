import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useImportantNotifications } from '@/lib/hooks/useNotifications'
import { createWrapper, seedOwnerSession, resetStores } from '../../utils'
import { server } from '../../mocks/server'
import type { AppNotification, NotificationImportance } from '@/lib/types/notification.types'

const PAGE_SIZE = 20

function notification(
  id: string,
  importance: NotificationImportance,
  createdAt = '2026-07-01T00:00:00.000Z',
): AppNotification {
  return {
    id,
    workspaceId: 'ws-test-123',
    recipientUserId: 'u1',
    actorUserId: null,
    type: 'GENERIC',
    importance,
    title: `title-${id}`,
    body: `body-${id}`,
    entityType: null,
    entityId: null,
    metadata: null,
    readAt: null,
    emailSentAt: null,
    createdAt,
    updatedAt: createdAt,
  }
}

/** Serve `pages` as successive limit/offset pages of /api/notifications. */
function servePages(pages: AppNotification[][]) {
  let requestCount = 0
  server.use(
    http.get('/api/notifications', ({ request }) => {
      requestCount += 1
      const offset = Number(new URL(request.url).searchParams.get('offset') ?? 0)
      const index = Math.floor(offset / PAGE_SIZE)
      const data = pages[index] ?? []
      return HttpResponse.json({ data, totalRecords: 999, unreadCount: 0 })
    }),
  )
  return () => requestCount
}

/** A full page containing no important notifications. */
const fullPageOfNoise = (prefix: string) =>
  Array.from({ length: PAGE_SIZE }, (_, i) => notification(`${prefix}-${i}`, 'LOW'))

describe('useImportantNotifications', () => {
  beforeEach(() => seedOwnerSession())
  afterEach(() => resetStores())

  it('keeps only HIGH and CRITICAL, dropping LOW and NORMAL', async () => {
    servePages([
      [
        notification('low', 'LOW'),
        notification('high', 'HIGH'),
        notification('normal', 'NORMAL'),
        notification('critical', 'CRITICAL'),
      ],
    ])

    const { result } = renderHook(() => useImportantNotifications(5), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notifications.map((n) => n.id)).toEqual(['critical', 'high'])
  })

  it('sorts CRITICAL above HIGH, then newest first within a level', async () => {
    servePages([
      [
        notification('high-old', 'HIGH', '2026-07-01T00:00:00.000Z'),
        notification('crit-old', 'CRITICAL', '2026-07-02T00:00:00.000Z'),
        notification('high-new', 'HIGH', '2026-07-09T00:00:00.000Z'),
        notification('crit-new', 'CRITICAL', '2026-07-10T00:00:00.000Z'),
      ],
    ])

    const { result } = renderHook(() => useImportantNotifications(5), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notifications.map((n) => n.id)).toEqual([
      'crit-new',
      'crit-old',
      'high-new',
      'high-old',
    ])
  })

  it('caps the result at the requested limit', async () => {
    servePages([Array.from({ length: 10 }, (_, i) => notification(`h-${i}`, 'HIGH'))])

    const { result } = renderHook(() => useImportantNotifications(3), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notifications).toHaveLength(3)
  })

  it('pages further when the first page holds no important notifications', async () => {
    const countRequests = servePages([
      fullPageOfNoise('p0'),
      [notification('buried', 'HIGH')],
    ])

    const { result } = renderHook(() => useImportantNotifications(5), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notifications.map((n) => n.id)).toEqual(['buried'])
    expect(countRequests()).toBe(2)
  })

  it('stops after the page cap instead of scanning all history', async () => {
    // Every page is full and entirely unimportant, so the scan only stops
    // because of the cap — this is the runaway-pagination guard.
    const countRequests = servePages(
      Array.from({ length: 50 }, (_, i) => fullPageOfNoise(`p${i}`)),
    )

    const { result } = renderHook(() => useImportantNotifications(5), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false), { timeout: 10000 })

    expect(result.current.notifications).toEqual([])
    expect(countRequests()).toBe(5)
  })

  it('reports empty rather than loading when there is nothing important', async () => {
    servePages([[notification('low', 'LOW')]])

    const { result } = renderHook(() => useImportantNotifications(5), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notifications).toEqual([])
    expect(result.current.isError).toBe(false)
  })
})

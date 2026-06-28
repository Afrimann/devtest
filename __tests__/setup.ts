import '@testing-library/jest-dom'
import { beforeAll, afterAll, afterEach, vi } from 'vitest'
import { server } from './mocks/server'

// Start MSW before all tests, reset handlers after each, close after all
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// Mock next/navigation — components use these but we don't need real routing in unit tests
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => `/${import.meta.env.NEXT_PUBLIC_API_URL ?? ''}/dashboard`,
  useParams: () => ({ workspaceId: 'ws-test-123', id: 'c-1' }),
  useSearchParams: () => new URLSearchParams(),
}))

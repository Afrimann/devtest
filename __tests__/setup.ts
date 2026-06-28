import '@testing-library/jest-dom'
import { configure } from '@testing-library/react'
import { beforeAll, afterAll, afterEach, vi } from 'vitest'
import { server } from './mocks/server'

// React 18 concurrent mode can spread re-renders across multiple ticks,
// especially when multiple Zustand stores and React Query mutations mount
// simultaneously. Give waitFor more room to see the final settled state.
configure({ asyncUtilTimeout: 4000 })

// Start MSW before all tests, reset handlers after each, close after all
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// Mock next/navigation — components use these but we don't need real routing in unit tests
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/ws-test-123/dashboard',
  useParams: () => ({ workspaceId: 'ws-test-123', id: 'c-1' }),
  useSearchParams: () => new URLSearchParams(),
}))

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useUserStore } from '@/lib/stores/user.store'
import { WORKSPACE, OWNER_USER } from './mocks/fixtures'

/** Create a fresh QueryClient per test (no cache sharing between tests) */
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })
}

/** RTL wrapper that provides React Query context */
export function createWrapper() {
  const queryClient = makeQueryClient()
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

/** Seed Zustand stores with an authenticated owner session */
export function seedOwnerSession() {
  useAuthStore.setState({
    accessToken: 'test-token-abc',
    isAuthenticated: true,
    pendingEmail: null,
    pendingOtp: null,
  })
  useWorkspaceStore.setState({ workspace: WORKSPACE })
  useUserStore.setState({ user: OWNER_USER })
}

/** Reset all stores to initial (unauthenticated) state */
export function resetStores() {
  useAuthStore.setState({
    accessToken: null,
    isAuthenticated: false,
    pendingEmail: null,
    pendingOtp: null,
  })
  useWorkspaceStore.setState({ workspace: null })
  useUserStore.setState({ user: null })
}

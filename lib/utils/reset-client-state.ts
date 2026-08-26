import type { QueryClient } from '@tanstack/react-query'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'

function removeCookie(name: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; max-age=0`
}

// Wipes the previous account's stores/cookies/cached data — localStorage is origin-scoped, so a fresh account would otherwise inherit it.
export function resetClientState(queryClient?: QueryClient) {
  useUserStore.getState().clearUser()
  useWorkspaceStore.getState().clearWorkspace()
  removeCookie('workspace_id')
  removeCookie('onboarding_done')
  queryClient?.clear()
}

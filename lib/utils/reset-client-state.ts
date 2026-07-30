import type { QueryClient } from '@tanstack/react-query'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'

function removeCookie(name: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; max-age=0`
}

/**
 * Wipes every trace of the previous account from this device — persisted
 * stores, routing cookies, and cached server data. Runs whenever a new
 * session begins, because localStorage is scoped to the origin rather than
 * to the signed-in user, so a fresh account would otherwise inherit
 * whatever the last account left behind.
 */
export function resetClientState(queryClient?: QueryClient) {
  useUserStore.getState().clearUser()
  useWorkspaceStore.getState().clearWorkspace()
  removeCookie('workspace_id')
  removeCookie('onboarding_done')
  queryClient?.clear()
}

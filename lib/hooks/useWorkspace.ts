'use client'

import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { workspaceRepository } from '@/lib/repositories/workspace.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useAuthStore } from '@/lib/stores/auth.store'
import type { Workspace } from '@/lib/types/auth.types'

function setOnboardingCookie() {
  document.cookie = 'onboarding_done=1; path=/; max-age=31536000; SameSite=Lax'
}

export function setWorkspaceCookie(id: string) {
  document.cookie = `workspace_id=${id}; path=/; max-age=31536000; SameSite=Lax`
}

// Called after login/OAuth — fetches workspaces and routes accordingly.
export async function resolveWorkspaces(
  token: string,
  router: ReturnType<typeof useRouter>,
) {
  const [ownedResult, joinedResult] = await Promise.allSettled([
    workspaceRepository.getOwned(token),
    workspaceRepository.getJoined(token),
  ])

  const ownedData = ownedResult.status === 'fulfilled' ? (ownedResult.value.data ?? []) : []
  const joinedData = joinedResult.status === 'fulfilled' ? (joinedResult.value.data ?? []) : []

  // Both failed — surface the error so the caller can show a toast
  if (ownedResult.status === 'rejected' && joinedResult.status === 'rejected') {
    throw ownedResult.reason
  }

  const all = [...ownedData, ...joinedData]

  if (all.length === 0) {
    router.push('/auth/details')
  } else if (all.length === 1) {
    useWorkspaceStore.getState().setWorkspace(all[0])
    setOnboardingCookie()
    setWorkspaceCookie(all[0].id)
    router.push(`/${all[0].id}/dashboard`)
  } else {
    router.push('/auth/select-workspace')
  }
}

// Used on the select-workspace page to list all available workspaces.
export function useWorkspaces() {
  const token = useAuthStore((state) => state.accessToken)

  return useQuery({
    queryKey: ['workspaces'],
    queryFn: async () => {
      const [owned, joined] = await Promise.all([
        workspaceRepository.getOwned(token!),
        workspaceRepository.getJoined(token!),
      ])
      return [...owned.data, ...joined.data]
    },
    enabled: !!token,
    staleTime: 2 * 60 * 1000,
  })
}

// Silently keeps the Zustand workspace store in sync with the server.
// Call once in the workspace shell — shows no loading state since the
// persisted value is used immediately while the fresh data loads in.
export function useWorkspaceSync() {
  const { workspace, setWorkspace } = useWorkspaceStore()

  return useQuery({
    queryKey: ['workspace', workspace?.id],
    queryFn: async () => {
      const res = await workspaceRepository.getById(workspace!.id)
      setWorkspace(res.data)
      return res.data
    },
    enabled: !!workspace?.id,
    staleTime: 5 * 60 * 1000,
  })
}

// Used when the user picks a workspace from the selection page.
export function useActivateWorkspace() {
  const { setWorkspace } = useWorkspaceStore()
  const router = useRouter()

  return (workspace: Workspace) => {
    setWorkspace(workspace)
    setOnboardingCookie()
    setWorkspaceCookie(workspace.id)
    router.push(`/${workspace.id}/dashboard`)
  }
}

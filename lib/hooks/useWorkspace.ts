'use client'

import { useQuery, useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { workspaceRepository } from '@/lib/repositories/workspace.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useAuthStore } from '@/lib/stores/auth.store'
import { HttpError } from '@/lib/types/api.types'
import type { Workspace } from '@/lib/types/auth.types'

function setOnboardingCookie() {
  document.cookie = 'onboarding_done=1; path=/; max-age=31536000; SameSite=Lax'
}

export function setWorkspaceCookie(id: string) {
  document.cookie = `workspace_id=${id}; path=/; max-age=31536000; SameSite=Lax`
}

// `emptyFallback` controls where to send users who have no workspaces yet.
export async function resolveWorkspaces(
  token: string,
  router: ReturnType<typeof useRouter>,
  emptyFallback = '/auth/details',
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
    router.push(emptyFallback)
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
// If the workspace no longer exists (404/403), clears all state and redirects.
export function useWorkspaceSync() {
  const { workspace, setWorkspace, clearWorkspace } = useWorkspaceStore()
  const router = useRouter()

  return useQuery({
    queryKey: ['workspace', workspace?.id],
    queryFn: async () => {
      try {
        const res = await workspaceRepository.getById(workspace!.id)
        setWorkspace(res.data)
        return res.data
      } catch (error) {
        if (error instanceof HttpError && (error.statusCode === 404 || error.statusCode === 403)) {
          clearWorkspace()
          document.cookie = 'workspace_id=; path=/; max-age=0'
          document.cookie = 'onboarding_done=; path=/; max-age=0'
          toast.error('This workspace no longer exists.')
          router.replace('/auth/select-workspace')
          return null
        }
        throw error
      }
    },
    enabled: !!workspace?.id,
    staleTime: 2 * 60 * 1000,
    retry: (failureCount, error) =>
      !(error instanceof HttpError && (error.statusCode === 404 || error.statusCode === 403)) &&
      failureCount < 1,
  })
}

export function useDeleteWorkspace() {
  const router = useRouter()

  return useMutation({
    mutationFn: (workspaceId: string) => workspaceRepository.deleteWorkspace(workspaceId),
    onSuccess: async () => {
      useWorkspaceStore.getState().clearWorkspace()
      document.cookie = 'workspace_id=; path=/; max-age=0'
      document.cookie = 'onboarding_done=; path=/; max-age=0'
      toast.success('Workspace deleted.')
      const { accessToken } = useAuthStore.getState()
      try {
        // Routes to the next workspace if one exists, or /auth/workspace to create a new one.
        await resolveWorkspaces(accessToken!, router, '/auth/workspace')
      } catch {
        router.push('/auth/workspace')
      }
    },
    onError: (error) => {
      toast.error(error instanceof HttpError ? error.message : 'Could not delete workspace. Please try again.')
    },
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

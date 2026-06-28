'use client'

import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { workspaceRepository } from '@/lib/repositories/workspace.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useAuthStore } from '@/lib/stores/auth.store'
import { HttpError } from '@/lib/types/api.types'
import type { Workspace } from '@/lib/types/auth.types'

function useAuthStoreHydrated() {
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist?.hasHydrated() ?? false)
  useEffect(() => {
    if (useAuthStore.persist?.hasHydrated()) {
      setHydrated(true)
      return
    }
    return useAuthStore.persist?.onFinishHydration(() => setHydrated(true))
  }, [])
  return hydrated
}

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
  const hydrated = useAuthStoreHydrated()

  const query = useQuery({
    queryKey: ['workspaces'],
    queryFn: async () => {
      const [owned, joined] = await Promise.all([
        workspaceRepository.getOwned(token!),
        workspaceRepository.getJoined(token!),
      ])
      return [...owned.data, ...joined.data]
    },
    enabled: hydrated && !!token,
    staleTime: 2 * 60 * 1000,
  })

  return { ...query, isLoading: !hydrated || query.isLoading }
}

// Silently keeps the Zustand workspace store in sync with the server.
// If the workspace no longer exists (404/403), clears all state and redirects.
export function useWorkspaceSync() {
  const { workspace, setWorkspace, clearWorkspace } = useWorkspaceStore()
  const router = useRouter()

  const query = useQuery({
    queryKey: ['workspace', workspace?.id],
    queryFn: async () => {
      const token = useAuthStore.getState().accessToken
      const res = await workspaceRepository.getById(workspace!.id, token ?? undefined)
      return res.data
    },
    enabled: !!workspace?.id,
    staleTime: 2 * 60 * 1000,
    retry: (failureCount, error) =>
      !(error instanceof HttpError && (error.statusCode === 404 || error.statusCode === 403)) &&
      failureCount < 1,
  })

  useEffect(() => {
    if (query.data) setWorkspace(query.data)
  }, [query.data, setWorkspace])

  useEffect(() => {
    if (!query.error) return
    if (query.error instanceof HttpError && (query.error.statusCode === 404 || query.error.statusCode === 403)) {
      clearWorkspace()
      document.cookie = 'workspace_id=; path=/; max-age=0'
      document.cookie = 'onboarding_done=; path=/; max-age=0'
      toast.error('This workspace no longer exists.')
      router.replace('/auth/select-workspace')
    }
  }, [query.error, clearWorkspace, router])

  return query
}

export function useDeleteWorkspace() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (workspaceId: string) => {
      const token = useAuthStore.getState().accessToken!
      return workspaceRepository.deleteWorkspace(workspaceId, token)
    },
    onSuccess: async () => {
      useWorkspaceStore.getState().clearWorkspace()
      queryClient.removeQueries({ queryKey: ['workspaces'] })
      document.cookie = 'workspace_id=; path=/; max-age=0'
      document.cookie = 'onboarding_done=; path=/; max-age=0'
      toast.success('Workspace deleted.')
      const { accessToken } = useAuthStore.getState()
      try {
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

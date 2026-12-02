'use client'

import { useEffect, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/lib/hooks/useAuth'
import { useAdminPreviewRoute } from '@/lib/providers/AdminPreviewProvider'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { resetClientState } from '@/lib/utils/reset-client-state'

// Drops persisted state from a different account — needed because OAuth redirects straight back into the app, skipping our own sign-in code path.
export function SessionScopeGuard({ children }: { children: ReactNode }) {
  const previewMode = useAdminPreviewRoute()
  const session = useSession({ enabled: previewMode === false })
  const queryClient = useQueryClient()
  const sessionUserId = session.data?.data?.id

  useEffect(() => {
    if (!sessionUserId) return

    const storedUserId = useUserStore.getState().user?.id
    const workspaceOwnerId = useWorkspaceStore.getState().userId
    const belongsToAnotherAccount =
      (storedUserId != null && storedUserId !== sessionUserId) ||
      (workspaceOwnerId != null && workspaceOwnerId !== sessionUserId)

    if (belongsToAnotherAccount) resetClientState(queryClient)
  }, [sessionUserId, queryClient])

  return <>{children}</>
}

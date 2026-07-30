'use client'

import { useEffect, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/lib/hooks/useAuth'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { resetClientState } from '@/lib/utils/reset-client-state'

/**
 * Drops persisted state that belongs to a different account than the one
 * currently signed in.
 *
 * Clearing on sign-in alone isn't enough: the OAuth flow redirects the
 * browser from the provider straight back into the app, so none of our
 * sign-in code runs on that path. Checking the live session against the
 * stored owner catches every entry point, including that one.
 */
export function SessionScopeGuard({ children }: { children: ReactNode }) {
  const session = useSession()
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

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useUserStore } from '@/lib/stores/user.store'
import type { Workspace } from '@/lib/types/auth.types'

interface WorkspaceState {
  workspace: Workspace | null
  // The account this selection belongs to. localStorage is scoped to the
  // origin, not to a user, so without this a second account signing in on
  // the same device inherits the first account's workspace.
  userId: string | null
  setWorkspace: (workspace: Workspace) => void
  clearWorkspace: () => void
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      workspace: null,
      userId: null,
      setWorkspace: (workspace) =>
        set({ workspace, userId: useUserStore.getState().user?.id ?? null }),
      clearWorkspace: () => set({ workspace: null, userId: null }),
    }),
    {
      name: 'harvesttrack-workspace',
    },
  ),
)

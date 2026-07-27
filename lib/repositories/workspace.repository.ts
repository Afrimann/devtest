import { apiRequest } from '@/lib/api/api-client'
import type { WorkspaceListResponse, WorkspaceSetupResponse } from '@/lib/types/auth.types'

export const workspaceRepository = {
  getOwned: () =>
    apiRequest<WorkspaceListResponse>('/api/workspaces', { authenticated: true }),

  getJoined: () =>
    apiRequest<WorkspaceListResponse>('/api/workspaces/joined', { authenticated: true }),

  getById: (workspaceId: string) =>
    apiRequest<WorkspaceSetupResponse>(`/api/workspaces/${workspaceId}`, { authenticated: true }),

  deleteWorkspace: (workspaceId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}`, { method: 'DELETE', authenticated: true }),
}

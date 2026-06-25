import { apiRequest } from '@/lib/api/api-client'
import type { WorkspaceListResponse, WorkspaceSetupResponse } from '@/lib/types/auth.types'

export const workspaceRepository = {
  getOwned: (token: string) =>
    apiRequest<WorkspaceListResponse>('/api/workspaces', { token }),

  getJoined: (token: string) =>
    apiRequest<WorkspaceListResponse>('/api/workspaces/joined', { token }),

  getById: (workspaceId: string) =>
    apiRequest<WorkspaceSetupResponse>(`/api/workspaces/${workspaceId}`),

  deleteWorkspace: (workspaceId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}`, { method: 'DELETE' }),
}

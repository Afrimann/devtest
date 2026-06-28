import { apiRequest } from '@/lib/api/api-client'
import type { WorkspaceListResponse, WorkspaceSetupResponse } from '@/lib/types/auth.types'

export const workspaceRepository = {
  getOwned: (token: string) =>
    apiRequest<WorkspaceListResponse>('/api/workspaces', { token }),

  getJoined: (token: string) =>
    apiRequest<WorkspaceListResponse>('/api/workspaces/joined', { token }),

  getById: (workspaceId: string, token?: string) =>
    apiRequest<WorkspaceSetupResponse>(`/api/workspaces/${workspaceId}`, token ? { token } : {}),

  deleteWorkspace: (workspaceId: string, token: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}`, { method: 'DELETE', token }),
}

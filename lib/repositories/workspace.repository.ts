import { apiRequest } from '@/lib/api/api-client'
import type {
  UpdateWorkspaceRequest,
  UpdateWorkspaceResponse,
  WorkspaceListResponse,
  WorkspaceSetupResponse,
} from '@/lib/types/auth.types'

// Empty string clears latitude/longitude/description server-side — `undefined` fields are omitted (left unchanged).
function toWorkspaceFormData(payload: UpdateWorkspaceRequest): FormData {
  const body = new FormData()
  if (payload.name !== undefined) body.append('name', payload.name)
  if (payload.latitude !== undefined) body.append('latitude', payload.latitude === null ? '' : String(payload.latitude))
  if (payload.longitude !== undefined) body.append('longitude', payload.longitude === null ? '' : String(payload.longitude))
  if (payload.description !== undefined) body.append('description', payload.description ?? '')
  if (payload.image) body.append('image', payload.image)
  return body
}

export const workspaceRepository = {
  getOwned: () =>
    apiRequest<WorkspaceListResponse>('/api/workspaces', { authenticated: true }),

  getJoined: () =>
    apiRequest<WorkspaceListResponse>('/api/workspaces/joined', { authenticated: true }),

  getById: (workspaceId: string) =>
    apiRequest<WorkspaceSetupResponse>(`/api/workspaces/${workspaceId}`, { authenticated: true }),

  updateWorkspace: (workspaceId: string, payload: UpdateWorkspaceRequest) =>
    apiRequest<UpdateWorkspaceResponse>(`/api/workspaces/${workspaceId}`, {
      method: 'PATCH',
      body: toWorkspaceFormData(payload),
      authenticated: true,
    }),

  deleteWorkspace: (workspaceId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}`, { method: 'DELETE', authenticated: true }),
}

import { apiRequest } from '@/lib/api/api-client'
import type {
  CareCadenceResponse,
  CreateCareCadencePayload,
  CreateCareCadenceResponse,
  ListCareCadencesResponse,
  ResetCareCadencesResponse,
  CareSummaryResponse,
  UpdateCareCadencePayload,
  UpdateCareCadenceResponse,
} from '@/lib/types/care-cadence.types'

export const careCadenceRepository = {
  list: (workspaceId: string) =>
    apiRequest<ListCareCadencesResponse>(`/api/workspaces/${workspaceId}/care-cadences`, {
      authenticated: true,
    }),

  get: (workspaceId: string, cadenceId: string) =>
    apiRequest<CareCadenceResponse>(
      `/api/workspaces/${workspaceId}/care-cadences/${cadenceId}`,
      { authenticated: true },
    ),

  create: (workspaceId: string, payload: CreateCareCadencePayload) =>
    apiRequest<CreateCareCadenceResponse>(`/api/workspaces/${workspaceId}/care-cadences`, {
      method: 'POST',
      body: payload,
      authenticated: true,
    }),

  update: (workspaceId: string, cadenceId: string, payload: UpdateCareCadencePayload) =>
    apiRequest<UpdateCareCadenceResponse>(
      `/api/workspaces/${workspaceId}/care-cadences/${cadenceId}`,
      {
        method: 'PATCH',
        body: payload,
        authenticated: true,
      },
    ),

  remove: (workspaceId: string, cadenceId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/care-cadences/${cadenceId}`, {
      method: 'DELETE',
      authenticated: true,
    }),

  resetDefaults: (workspaceId: string) =>
    apiRequest<ResetCareCadencesResponse>(
      `/api/workspaces/${workspaceId}/care-cadences/reset-defaults`,
      {
        method: 'POST',
        authenticated: true,
      },
    ),

  summary: (workspaceId: string) =>
    apiRequest<CareSummaryResponse>(`/api/workspaces/${workspaceId}/care/summary`, {
      authenticated: true,
    }),
}

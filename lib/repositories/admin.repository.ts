import { apiRequest } from '@/lib/api/api-client'
import type {
  AdminAuthRequest,
  AdminAuthResponse,
  AdminSignoutResponse,
  WaitlistListResponse,
  WaitlistQueryParams,
} from '@/lib/types/admin.types'

function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export const adminRepository = {
  signup: (data: AdminAuthRequest) =>
    apiRequest<AdminAuthResponse>('/api/admin/auth/signup', { method: 'POST', body: data }),

  signin: (data: AdminAuthRequest) =>
    apiRequest<AdminAuthResponse>('/api/admin/auth/signin', { method: 'POST', body: data }),

  signout: () => apiRequest<AdminSignoutResponse>('/api/admin/auth/signout', { method: 'POST' }),

  getWaitlist: (params: WaitlistQueryParams = {}) =>
    apiRequest<WaitlistListResponse>(`/api/admin/waitlist${toQueryString(params)}`),
}

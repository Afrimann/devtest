import { apiRequest } from '../api/api-client'
import type { NotificationPreferences } from '../types/auth.types'
import type {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  Setup2FAResponse,
  Verify2FARequest,
  Verify2FAResponse,
  SessionsResponse,
  RegenerateQrResponse,
} from '../types/settings.types'
import type { MessageResponse } from '../types/auth.types'

function toProfileFormData(data: UpdateProfileRequest): FormData {
  const body = new FormData()
  if (data.fullName !== undefined) body.append('fullName', data.fullName)
  if (data.phoneNumber !== undefined) body.append('phoneNumber', data.phoneNumber)
  if (data.language !== undefined) body.append('language', data.language)
  if (data.timezone !== undefined) body.append('timezone', data.timezone)
  if (data.theme !== undefined) body.append('theme', data.theme)
  if (data.photo) body.append('photo', data.photo)
  return body
}

export const settingsRepository = {
  getProfile: () =>
    apiRequest<ProfileResponse>('/api/settings/profile', { authenticated: true }),

  updateProfile: (data: UpdateProfileRequest) =>
    apiRequest<ProfileResponse>('/api/settings/profile', {
      method: 'PATCH',
      body: toProfileFormData(data),
      authenticated: true,
    }),

  changePassword: (data: ChangePasswordRequest) =>
    apiRequest<MessageResponse>('/api/settings/password', {
      method: 'PATCH',
      body: data,
      authenticated: true,
    }),

  updateNotifications: (preferences: NotificationPreferences) =>
    apiRequest<ProfileResponse>('/api/settings/notifications', {
      method: 'PATCH',
      body: { preferences },
      authenticated: true,
    }),

  setup2FA: () =>
    apiRequest<Setup2FAResponse>('/api/settings/2fa/setup', {
      method: 'POST',
      authenticated: true,
    }),

  verify2FA: (data: Verify2FARequest) =>
    apiRequest<Verify2FAResponse>('/api/settings/2fa/verify', {
      method: 'POST',
      body: data,
      authenticated: true,
    }),

  disable2FA: () =>
    apiRequest<MessageResponse>('/api/settings/2fa', {
      method: 'DELETE',
      authenticated: true,
    }),

  getSessions: () =>
    apiRequest<SessionsResponse>('/api/settings/sessions', { authenticated: true }),

  revokeSession: (sessionId: string) =>
    apiRequest<MessageResponse>(`/api/settings/sessions/${sessionId}`, {
      method: 'DELETE',
      authenticated: true,
    }),

  regenerateQr: () =>
    apiRequest<RegenerateQrResponse>('/api/qr/regenerate', {
      method: 'POST',
      authenticated: true,
    }),
}

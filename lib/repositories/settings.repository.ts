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
  getProfile: (token: string) =>
    apiRequest<ProfileResponse>('/api/settings/profile', { token }),

  updateProfile: (data: UpdateProfileRequest, token: string) =>
    apiRequest<ProfileResponse>('/api/settings/profile', {
      method: 'PATCH',
      body: toProfileFormData(data),
      token,
    }),

  changePassword: (data: ChangePasswordRequest, token: string) =>
    apiRequest<MessageResponse>('/api/settings/password', {
      method: 'PATCH',
      body: data,
      token,
    }),

  updateNotifications: (preferences: NotificationPreferences, token: string) =>
    apiRequest<ProfileResponse>('/api/settings/notifications', {
      method: 'PATCH',
      body: { preferences },
      token,
    }),

  setup2FA: (token: string) =>
    apiRequest<Setup2FAResponse>('/api/settings/2fa/setup', {
      method: 'POST',
      token,
    }),

  verify2FA: (data: Verify2FARequest, token: string) =>
    apiRequest<Verify2FAResponse>('/api/settings/2fa/verify', {
      method: 'POST',
      body: data,
      token,
    }),

  disable2FA: (token: string) =>
    apiRequest<MessageResponse>('/api/settings/2fa', {
      method: 'DELETE',
      token,
    }),

  getSessions: (token: string) =>
    apiRequest<SessionsResponse>('/api/settings/sessions', { token }),

  revokeSession: (sessionId: string, token: string) =>
    apiRequest<MessageResponse>(`/api/settings/sessions/${sessionId}`, {
      method: 'DELETE',
      token,
    }),

  regenerateQr: (token: string) =>
    apiRequest<RegenerateQrResponse>('/api/qr/regenerate', {
      method: 'POST',
      token,
    }),
}

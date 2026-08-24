import type { User, NotificationPreferences } from './auth.types'

export interface ProfileResponse {
  data: User
}

export interface UpdateProfileRequest {
  fullName?: string
  phoneNumber?: string
  photo?: File
  language?: string
  timezone?: string
  theme?: 'light' | 'dark' | 'system'
}

export interface UpdateNotificationsRequest {
  preferences: NotificationPreferences
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface Session {
  id: string
  device: string
  location?: string
  lastActiveAt: string
  current: boolean
}

export interface SessionsResponse {
  data: Session[]
}

export interface RegenerateQrResponse {
  data: {
    qrCodeUrl: string
  }
}

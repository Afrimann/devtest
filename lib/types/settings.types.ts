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

export interface Setup2FAResponse {
  data: {
    qrCodeUrl: string
    secret: string
  }
}

export interface Verify2FARequest {
  code: string
}

export interface Verify2FAResponse {
  data: {
    backupCodes: string[]
  }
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

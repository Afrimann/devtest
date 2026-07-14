'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { settingsRepository } from '@/lib/repositories/settings.repository'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useUserStore } from '@/lib/stores/user.store'
import { HttpError } from '@/lib/types/api.types'
import type { NotificationPreferences } from '@/lib/types/auth.types'
import type { UpdateProfileRequest, ChangePasswordRequest, Verify2FARequest } from '@/lib/types/settings.types'

function errorMsg(error: unknown, fallback: string) {
  return error instanceof HttpError ? error.message : fallback
}

export function useProfile() {
  const { accessToken } = useAuthStore()

  return useQuery({
    queryKey: ['settings-profile'],
    queryFn: () => settingsRepository.getProfile(useAuthStore.getState().accessToken!),
    enabled: !!accessToken,
    staleTime: 2 * 60 * 1000,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.updateProfile(data, accessToken!)
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      const current = useUserStore.getState().user
      if (current) useUserStore.getState().setUser({ ...current, ...response.data })
      toast.success('Profile updated.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not update profile. Please try again.'))
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.changePassword(data, accessToken!)
    },
    onSuccess: () => {
      toast.success('Password changed.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not change password. Please try again.'))
    },
  })
}

export function useNotificationPreferences() {
  const { data, isLoading } = useProfile()
  return { preferences: data?.data.notificationPreferences, isLoading }
}

export function useUpdateNotifications() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.updateNotifications(preferences, accessToken!)
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      const current = useUserStore.getState().user
      if (current) useUserStore.getState().setUser({ ...current, ...response.data })
      toast.success('Notification preferences saved.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not save notification preferences. Please try again.'))
    },
  })
}

export function useSetup2FA() {
  return useMutation({
    mutationFn: () => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.setup2FA(accessToken!)
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not start 2FA setup. Please try again.'))
    },
  })
}

export function useVerify2FA() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Verify2FARequest) => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.verify2FA(data, accessToken!)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      const current = useUserStore.getState().user
      if (current) useUserStore.getState().setUser({ ...current, twoFactorEnabled: true })
      toast.success('Two-factor authentication enabled.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Invalid code. Please try again.'))
    },
  })
}

export function useDisable2FA() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.disable2FA(accessToken!)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      const current = useUserStore.getState().user
      if (current) useUserStore.getState().setUser({ ...current, twoFactorEnabled: false })
      toast.success('Two-factor authentication disabled.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not disable 2FA. Please try again.'))
    },
  })
}

export function useSessions() {
  const { accessToken } = useAuthStore()

  return useQuery({
    queryKey: ['settings-sessions'],
    queryFn: () => settingsRepository.getSessions(useAuthStore.getState().accessToken!),
    enabled: !!accessToken,
    staleTime: 60 * 1000,
  })
}

export function useRevokeSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.revokeSession(sessionId, accessToken!)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-sessions'] })
      toast.success('Session revoked.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not revoke session. Please try again.'))
    },
  })
}

export function useRegenerateQr() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => {
      const { accessToken } = useAuthStore.getState()
      return settingsRepository.regenerateQr(accessToken!)
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      const current = useUserStore.getState().user
      if (current) useUserStore.getState().setUser({ ...current, qrCodeUrl: response.data.qrCodeUrl })
      toast.success('QR code regenerated.')
    },
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not regenerate QR code. Please try again.'))
    },
  })
}

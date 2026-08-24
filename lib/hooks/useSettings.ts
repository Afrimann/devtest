'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { settingsRepository } from '@/lib/repositories/settings.repository'
import { authRepository } from '@/lib/repositories/auth.repository'
import { useUserStore } from '@/lib/stores/user.store'
import { getErrorMessage as errorMsg } from '@/lib/utils/errors'
import type { NotificationPreferences, Confirm2FARequest, Disable2FARequest } from '@/lib/types/auth.types'
import type { UpdateProfileRequest, ChangePasswordRequest } from '@/lib/types/settings.types'

export function useProfile() {
  return useQuery({
    queryKey: ['settings-profile'],
    queryFn: () => settingsRepository.getProfile(),
    staleTime: 2 * 60 * 1000,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => settingsRepository.updateProfile(data),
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
    mutationFn: (data: ChangePasswordRequest) => settingsRepository.changePassword(data),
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
    mutationFn: (preferences: NotificationPreferences) => settingsRepository.updateNotifications(preferences),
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

export function use2FAStatus() {
  return useQuery({
    queryKey: ['auth', '2fa-status'],
    queryFn: () => authRepository.get2FAStatus(),
    staleTime: 60 * 1000,
  })
}

export function useSetup2FA() {
  return useMutation({
    mutationFn: () => authRepository.setup2FA(),
    onError: (error) => {
      toast.error(errorMsg(error, 'Could not start 2FA setup. Please try again.'))
    },
  })
}

export function useConfirm2FA() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Confirm2FARequest) => authRepository.confirm2FA(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      queryClient.invalidateQueries({ queryKey: ['auth', '2fa-status'] })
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
    mutationFn: (data: Disable2FARequest) => authRepository.disable2FA(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] })
      queryClient.invalidateQueries({ queryKey: ['auth', '2fa-status'] })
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
  return useQuery({
    queryKey: ['settings-sessions'],
    queryFn: () => settingsRepository.getSessions(),
    staleTime: 60 * 1000,
  })
}

export function useRevokeSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) => settingsRepository.revokeSession(sessionId),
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
    mutationFn: () => settingsRepository.regenerateQr(),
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

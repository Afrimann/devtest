'use client'

import { useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { adminRepository } from '@/lib/repositories/admin.repository'
import { authRepository } from '@/lib/repositories/auth.repository'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import { getAdminPreviewWaitlist } from '@/lib/data/admin-preview'
import { useAdminStore } from '@/lib/stores/admin.store'
import { HttpError } from '@/lib/types/api.types'
import { getErrorMessage } from '@/lib/utils/errors'
import type { AdminAuthRequest, WaitlistQueryParams } from '@/lib/types/admin.types'

export function useAdminSignup() {
  const router = useRouter()
  const setAdmin = useAdminStore((s) => s.setAdmin)

  return useMutation({
    mutationFn: (data: AdminAuthRequest) => adminRepository.signup(data),
    onSuccess: (response) => {
      setAdmin(response.data)
      router.push('/login')
    },
  })
}

export function useAdminSignin() {
  const router = useRouter()
  const setAdmin = useAdminStore((s) => s.setAdmin)

  return useMutation({
    mutationFn: (data: AdminAuthRequest) => adminRepository.signin(data),
    onSuccess: (response) => {
      setAdmin(response.data)
      router.push('/admin')
    },
  })
}

export function useAdminSignout() {
  const router = useRouter()
  const clearAdmin = useAdminStore((s) => s.clearAdmin)

  return useMutation({
    mutationFn: () => adminRepository.signout(),
    onSettled: () => {
      // Best-effort — even if the request fails, the admin should still land
      // back on the login screen with local state cleared.
      clearAdmin()
      router.push('/admin/login')
    },
  })
}

// Belt-and-suspenders alongside useAdminGate: if the cookie expires while
// already on this page, a 401 here redirects straight to login rather than
// routing through the main app's handleExpiredSession (a different auth
// domain entirely).
export function useWaitlist(params: WaitlistQueryParams = {}) {
  const router = useRouter()
  const clearAdmin = useAdminStore((s) => s.clearAdmin)
  const previewMode = useAdminPreview()

  const query = useQuery({
    queryKey: ['admin', 'waitlist', previewMode ? 'preview' : 'live', params],
    queryFn: () =>
      previewMode
        ? getAdminPreviewWaitlist(params)
        : adminRepository.getWaitlist(params),
    retry: (failureCount, error) =>
      !(error instanceof HttpError && error.statusCode === 401) && failureCount < 1,
  })

  useEffect(() => {
    if (previewMode || !query.error) return
    if (query.error instanceof HttpError && query.error.statusCode === 401) {
      clearAdmin()
      router.replace('/admin/login')
    } else {
      toast.error(getErrorMessage(query.error, 'Could not load the waitlist.'))
    }
  }, [previewMode, query.error, clearAdmin, router])

  return query
}

// The backend has no admin-session endpoint yet, so the existing session
// endpoint cannot validate the admin-token cookie. Preview mode uses fixture
// data only and requires development mode or an explicit deployment opt-in.
export function useAdminGate(previewMode: boolean | null = false) {
  const router = useRouter()
  const admin = useAdminStore((s) => s.admin)
  const clearAdmin = useAdminStore((s) => s.clearAdmin)

  const session = useQuery({
    queryKey: ['admin', 'session'],
    queryFn: () => authRepository.session(),
    retry: false,
    staleTime: 60 * 1000,
    enabled: previewMode === false,
  })

  useEffect(() => {
    if (previewMode !== false || !session.isError) return
    clearAdmin()
    router.replace('/admin/login')
  }, [previewMode, session.isError, clearAdmin, router])

  return {
    admin: previewMode ? null : admin,
    isReady: previewMode === true || session.isSuccess,
  }
}

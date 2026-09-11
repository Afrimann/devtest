'use client'

import { useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { adminRepository } from '@/lib/repositories/admin.repository'
import { authRepository } from '@/lib/repositories/auth.repository'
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

  const query = useQuery({
    queryKey: ['admin', 'waitlist', params],
    queryFn: () => adminRepository.getWaitlist(params),
    retry: (failureCount, error) =>
      !(error instanceof HttpError && error.statusCode === 401) && failureCount < 1,
  })

  useEffect(() => {
    if (!query.error) return
    if (query.error instanceof HttpError && query.error.statusCode === 401) {
      clearAdmin()
      router.replace('/admin/login')
    } else {
      toast.error(getErrorMessage(query.error, 'Could not load the waitlist.'))
    }
  }, [query.error, clearAdmin, router])

  return query
}

// Guards every admin dashboard page against a direct visit with no session.
// This is the same GET /api/auth/session endpoint the workspace app checks —
// admin accounts ride the same cookie-based session, there is no separate
// admin session endpoint. A live server check (not the persisted `admin`
// object, which only proves a signin happened at some point) is what
// actually reflects whether the cookie is still valid.
export function useAdminGate() {
  const router = useRouter()
  const admin = useAdminStore((s) => s.admin)
  const clearAdmin = useAdminStore((s) => s.clearAdmin)

  const session = useQuery({
    queryKey: ['admin', 'session'],
    queryFn: () => authRepository.session(),
    retry: false,
    staleTime: 60 * 1000,
  })

  useEffect(() => {
    if (!session.isError) return
    clearAdmin()
    router.replace('/admin/login')
  }, [session.isError, clearAdmin, router])

  return { admin, isReady: session.isSuccess }
}

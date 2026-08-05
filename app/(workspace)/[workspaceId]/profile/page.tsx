import { Suspense } from 'react'
import type { Metadata } from 'next'
import ProfilePage from '@/features/workspace/profile/ProfilePage'

export const metadata: Metadata = { title: 'Profile & settings' }

export default function Profile() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <ProfilePage />
    </Suspense>
  )
}

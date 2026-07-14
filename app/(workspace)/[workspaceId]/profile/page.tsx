import { Suspense } from 'react'
import ProfilePage from '@/features/workspace/profile/ProfilePage'

export default function Profile() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <ProfilePage />
    </Suspense>
  )
}

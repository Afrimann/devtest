import type { Metadata } from 'next'
import AdminAuthCard from '@/features/admin/AdminAuthCard'
import AdminSignupForm from '@/features/admin/AdminSignupForm'

export const metadata: Metadata = { title: 'Create admin account', robots: { index: false, follow: false } }

export default function AdminSignupPage() {
  return (
    <AdminAuthCard title="Create admin account" subtitle="For the founder and co-founder only.">
      <AdminSignupForm />
    </AdminAuthCard>
  )
}

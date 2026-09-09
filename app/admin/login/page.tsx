import type { Metadata } from 'next'
import AdminAuthCard from '@/features/admin/AdminAuthCard'
import AdminLoginForm from '@/features/admin/AdminLoginForm'

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false, follow: false } }

export default function AdminLoginPage() {
  return (
    <AdminAuthCard title="Sign in" subtitle="Platform administration access.">
      <AdminLoginForm />
    </AdminAuthCard>
  )
}

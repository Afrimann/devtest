import type { Metadata } from 'next'
import PrivacyPolicyPage from '@/features/legal/PrivacyPolicyPage'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How HarvestTrack collects, uses, and protects your personal information.',
  alternates: { canonical: '/privacy' },
}

export default function Page() {
  return <PrivacyPolicyPage />
}

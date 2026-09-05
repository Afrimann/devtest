import type { Metadata } from 'next'
import SupportPage from '@/features/workspace/support/SupportPage'

export const metadata: Metadata = { title: 'Support' }

export default function Page() {
  return <SupportPage />
}

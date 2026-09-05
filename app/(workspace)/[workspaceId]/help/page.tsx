import type { Metadata } from 'next'
import HelpPage from '@/features/workspace/help/HelpPage'

export const metadata: Metadata = { title: 'Help Centre' }

export default function Page() {
  return <HelpPage />
}

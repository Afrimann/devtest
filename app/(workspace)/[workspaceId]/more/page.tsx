import type { Metadata } from 'next'
import MorePage from '@/features/workspace/more/MorePage'

export const metadata: Metadata = { title: 'More' }

export default function More() {
  return <MorePage />
}

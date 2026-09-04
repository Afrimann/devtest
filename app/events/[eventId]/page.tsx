import type { Metadata } from 'next'
import PublicEventPage from '@/features/events/public/PublicEventPage'

export const metadata: Metadata = {
  title: 'Event',
  description: 'View event details and location on HarvestTrack.',
}

export default function PublicEventRoute() {
  return <PublicEventPage />
}

import type { Metadata } from 'next'
import CareCadencesPage from '@/features/care-cadences/CareCadencesPage'

export const metadata: Metadata = { title: 'Care Cadences' }

export default function CareCadencesRoute() {
  return (
    <div
      className="flex-1 overflow-y-auto"
      style={{ backgroundColor: 'var(--color-surface-muted)' }}
    >
      <CareCadencesPage />
    </div>
  )
}

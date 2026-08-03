import type { Metadata } from 'next'
import TeamPage from '@/features/workspace/team/TeamPage'

export const metadata: Metadata = { title: 'Team' }

export default function Team() {
  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <TeamPage />
    </div>
  )
}

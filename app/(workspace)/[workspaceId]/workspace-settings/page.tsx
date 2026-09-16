import type { Metadata } from 'next'
import WorkspaceSettingsPage from '@/features/workspace/more/WorkspaceSettingsPage'

export const metadata: Metadata = { title: 'Workspace Settings' }

export default function WorkspaceSettings() {
  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <WorkspaceSettingsPage />
    </div>
  )
}

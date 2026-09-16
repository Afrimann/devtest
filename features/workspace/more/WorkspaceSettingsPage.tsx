'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, Lock } from 'lucide-react'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import WorkspaceSettingsForm from './WorkspaceSettingsForm'

export default function WorkspaceSettingsPage() {
  const router = useRouter()
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember()
  const isOwner = !memberLoading && (!currentMember || currentMember.isOwner)

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto flex flex-col gap-5">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-heading transition-colors duration-150 w-fit"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div>
        <h1 className="font-bold text-lg text-heading">Workspace settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage this workspace&apos;s name, description, location, and logo.
        </p>
      </div>

      {memberLoading || !workspace ? null : !isOwner ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-card bg-surface px-6 py-16 text-center">
          <div className="flex items-center justify-center rounded-2xl bg-surface-hover" style={{ width: 48, height: 48 }}>
            <Lock size={22} className="text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-heading">Owners only</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
              Only the workspace owner can view or change these settings.
            </p>
          </div>
        </div>
      ) : (
        <WorkspaceSettingsForm workspace={workspace} />
      )}
    </div>
  )
}

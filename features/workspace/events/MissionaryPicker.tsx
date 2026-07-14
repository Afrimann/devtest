'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { useMembers } from '@/lib/hooks/useTeams'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'

interface MissionaryPickerProps {
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export default function MissionaryPicker({ selectedIds, onChange }: MissionaryPickerProps) {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { data } = useMembers(workspace?.id)
  const members = data?.data ?? []

  function toggle(id: string) {
    onChange(selectedIds.includes(id) ? selectedIds.filter((m) => m !== id) : [...selectedIds, id])
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Missionaries present <span className="font-normal normal-case text-subtle">(optional)</span>
      </label>
      {members.length === 0 ? (
        <p className="text-sm text-subtle rounded-xl border border-dashed border-border px-3 py-2.5">
          No team members found yet.
        </p>
      ) : (
        <div className="max-h-40 overflow-y-auto rounded-xl border border-border bg-surface-muted p-2 flex flex-col gap-1">
          {members.map((member) => (
            <label
              key={member.id}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-body hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
            >
              <Checkbox
                checked={selectedIds.includes(member.id)}
                onCheckedChange={() => toggle(member.id)}
              />
              <span className="truncate">{member.username || member.email}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

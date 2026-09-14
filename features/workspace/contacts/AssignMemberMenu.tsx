'use client'

import { Check } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import type { WorkspaceMember } from '@/lib/types/team.types'

function memberInitials(member: WorkspaceMember): string {
  return (member.username || member.email).slice(0, 2).toUpperCase()
}

/** Presentational list body — shared by the Popover below and any host that manages its own open/close (e.g. a custom portal menu). */
export function MemberAssignList({
  members,
  currentAssigneeId,
  onSelect,
  isAssigning,
}: {
  members: WorkspaceMember[]
  currentAssigneeId?: string
  onSelect: (memberId: string) => void
  isAssigning?: boolean
}) {
  if (members.length === 0) {
    return (
      <p className="px-3 py-2 text-sm" style={{ color: 'var(--color-subtle)' }}>
        No team members yet.
      </p>
    )
  }

  return (
    <div className="py-1 max-h-64 overflow-y-auto">
      {members.map((member) => {
        const isCurrent = member.id === currentAssigneeId
        return (
          <button
            key={member.id}
            type="button"
            disabled={isAssigning || isCurrent}
            onClick={() => onSelect(member.id)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors duration-150 hover:bg-surface-hover disabled:cursor-default"
          >
            <Avatar className="h-6 w-6 shrink-0">
              <AvatarImage src={member.image ?? undefined} alt={member.username || member.email} />
              <AvatarFallback className="text-[10px]">{memberInitials(member)}</AvatarFallback>
            </Avatar>
            <span className="flex-1 truncate" style={{ color: 'var(--color-body)' }}>
              {member.username || member.email}
            </span>
            {isCurrent && <Check size={14} className="shrink-0 text-primary" />}
          </button>
        )
      })}
    </div>
  )
}

interface AssignMemberMenuProps {
  members: WorkspaceMember[]
  currentAssigneeId?: string
  onAssign: (memberId: string) => void
  isAssigning?: boolean
  trigger: React.ReactNode
  align?: 'start' | 'end' | 'center'
}

/** Popover-based picker for contexts that aren't already managing their own floating menu (toolbar bulk bar, contact detail page). */
export default function AssignMemberMenu({
  members,
  currentAssigneeId,
  onAssign,
  isAssigning,
  trigger,
  align = 'start',
}: AssignMemberMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} className="w-56 p-0">
        <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: 'var(--color-subtle)' }}>
            Assign to
          </p>
        </div>
        <MemberAssignList
          members={members}
          currentAssigneeId={currentAssigneeId}
          onSelect={onAssign}
          isAssigning={isAssigning}
        />
      </PopoverContent>
    </Popover>
  )
}

'use client'

import { useState } from 'react'
import { Pencil, RotateCcw, Trash2 } from 'lucide-react'
import {
  useCareCadences,
  useDeleteCareCadence,
  useResetCareCadences,
  useUpdateCareCadence,
} from '@/lib/hooks/useCareCadences'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import type { CareCadence, CareCadenceEscalateTo } from '@/lib/types/care-cadence.types'
import { STATUS_TO_STAGE } from '@/lib/types/contact.types'
import type { ContactStatus } from '@/lib/types/contact.types'
import { CadenceRulesSkeleton } from './CadenceRulesSkeleton'
import EditCadenceDialog from './EditCadenceDialog'

export { CadenceRulesSkeleton } from './CadenceRulesSkeleton'

const ESCALATE_LABEL: Record<CareCadenceEscalateTo, string> = {
  ASSIGNEE: 'Assignee only',
  ASSIGNEE_THEN_MANAGERS: 'Assignee, then managers',
  MANAGERS: 'Managers only',
}

function stageLabels(stages: number[]): string {
  return stages
    .map((s) => STATUS_TO_STAGE[s as ContactStatus] ?? `Status ${s}`)
    .join(', ')
}

function CadenceCard({
  cadence,
  canManage,
  onEdit,
}: {
  cadence: CareCadence
  canManage: boolean
  onEdit: (cadence: CareCadence) => void
}) {
  const updateCadence = useUpdateCareCadence()
  const deleteCadence = useDeleteCareCadence()

  return (
    <section className="rounded-2xl border border-border-card bg-surface p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-heading">{cadence.name}</h3>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {cadence.key}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: cadence.enabled
                  ? 'var(--color-success-muted)'
                  : 'var(--color-surface-hover)',
                color: cadence.enabled
                  ? 'var(--color-success-text)'
                  : 'var(--color-muted)',
              }}
            >
              {cadence.enabled ? 'On' : 'Off'}
            </span>
          </div>
          <dl className="mt-3 flex flex-col gap-1.5 text-xs text-subtle sm:flex-row sm:flex-wrap sm:gap-x-4">
            <div>
              <span className="font-semibold text-muted-foreground">Trigger: </span>
              {cadence.trigger === 'NO_ACTIVITY' ? 'No activity' : 'Stage stale'}
            </div>
            <div>
              <span className="font-semibold text-muted-foreground">Stages: </span>
              {stageLabels(cadence.stages)}
            </div>
            <div>
              <span className="font-semibold text-muted-foreground">Escalate: </span>
              {ESCALATE_LABEL[cadence.escalateTo]}
            </div>
            <div>
              <span className="font-semibold text-muted-foreground">Channels: </span>
              {cadence.channels.join(', ')}
            </div>
            <div>
              <span className="font-semibold text-muted-foreground">Sources: </span>
              {cadence.sources.length === 0 ? 'All' : cadence.sources.join(', ')}
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            {cadence.checkpoints.map((day) => (
              <span
                key={day}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-heading"
              >
                Day {day}
                <span className="font-normal text-subtle">
                  {cadence.severityByCheckpoint[String(day)] ?? '—'}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled={!canManage || updateCadence.isPending}
            onClick={() =>
              updateCadence.mutate({
                cadenceId: cadence.id,
                payload: { enabled: !cadence.enabled },
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-body hover:bg-surface-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cadence.enabled ? 'Disable' : 'Enable'}
          </button>
          <button
            type="button"
            disabled={!canManage}
            onClick={() => onEdit(cadence)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-body hover:bg-surface-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil size={14} />
            Edit
          </button>
          <button
            type="button"
            disabled={!canManage || deleteCadence.isPending}
            onClick={() => {
              if (!window.confirm(`Delete “${cadence.name}”? Contacts using this policy will stop receiving its reminders.`)) {
                return
              }
              deleteCadence.mutate(cadence.id)
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-body hover:bg-surface-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>
    </section>
  )
}

export default function CadenceRules({
  createOpen = false,
  onCreateOpenChange,
}: {
  createOpen?: boolean
  onCreateOpenChange?: (open: boolean) => void
}) {
  const { data, isLoading, isError } = useCareCadences()
  const resetDefaults = useResetCareCadences()
  const { member, isLoading: memberLoading } = useCurrentMember()
  const [editing, setEditing] = useState<CareCadence | null>(null)
  const [internalCreateOpen, setInternalCreateOpen] = useState(false)
  const isCreating = onCreateOpenChange ? createOpen : internalCreateOpen
  const setCreating = onCreateOpenChange ?? setInternalCreateOpen
  const canManage =
    !memberLoading &&
    (!!member?.isOwner || !!member?.permissions.includes('CARE_CADENCE_MANAGE'))

  if (isLoading) return <CadenceRulesSkeleton />

  if (isError) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        Could not load care cadences. You may need CARE_CADENCE_READ permission.
      </p>
    )
  }

  const cadences = [...(data?.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Policies are seeded by the workspace. Edit checkpoints, stages, and escalation here.
          Reset restores First hello, Warm lead, and Discipleship drift.
        </p>
        {canManage && (
          <button
            type="button"
            disabled={resetDefaults.isPending}
            onClick={() => {
              if (
                !window.confirm(
                  'Reset all care cadences to defaults? This clears firing history and cannot be undone.',
                )
              ) {
                return
              }
              resetDefaults.mutate()
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-body hover:bg-surface-hover transition-colors disabled:opacity-50"
          >
            <RotateCcw size={14} />
            {resetDefaults.isPending ? 'Resetting…' : 'Reset defaults'}
          </button>
        )}
      </div>

      {cadences.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">No cadences yet.</p>
      ) : (
        cadences.map((cadence) => (
          <CadenceCard
            key={cadence.id}
            cadence={cadence}
            canManage={canManage}
            onEdit={(c) => {
              setCreating(false)
              setEditing(c)
            }}
          />
        ))
      )}

      <EditCadenceDialog
        cadence={isCreating ? null : editing}
        open={isCreating || editing != null}
        onOpenChange={(open) => {
          if (open) return
          setCreating(false)
          setEditing(null)
        }}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateCareCadence, useUpdateCareCadence } from '@/lib/hooks/useCareCadences'
import type {
  CareCadence,
  CareCadenceChannel,
  CareCadenceEscalateTo,
  CareCadenceSource,
  CareCadenceTrigger,
  CareSeverity,
  CreateCareCadencePayload,
  UpdateCareCadencePayload,
} from '@/lib/types/care-cadence.types'
import { STATUS_TO_STAGE } from '@/lib/types/contact.types'
import type { ContactStatus } from '@/lib/types/contact.types'
import { Plus, X } from 'lucide-react'

const STAGE_OPTIONS: ContactStatus[] = [1, 2, 3, 4]
const SOURCE_OPTIONS: CareCadenceSource[] = ['MANUAL', 'QR', 'EVENT']
const CHANNEL_OPTIONS: CareCadenceChannel[] = ['inApp', 'email', 'webPush']
const SEVERITIES: CareSeverity[] = ['NUDGE', 'ATTENTION', 'URGENT']
const ESCALATE_OPTIONS: { value: CareCadenceEscalateTo; label: string }[] = [
  { value: 'ASSIGNEE', label: 'Assignee only' },
  { value: 'ASSIGNEE_THEN_MANAGERS', label: 'Assignee, then managers' },
  { value: 'MANAGERS', label: 'Managers only' },
]

const TRIGGER_OPTIONS: { value: CareCadenceTrigger; label: string }[] = [
  { value: 'NO_ACTIVITY', label: 'No activity' },
  { value: 'STAGE_STALE', label: 'Stage stale' },
]
const CREATE_DEFAULTS = {
  name: '',
  stages: [1] as number[],
  checkpoints: [1, 3, 7],
  severityByCheckpoint: { '1': 'NUDGE', '3': 'ATTENTION', '7': 'URGENT' } as Record<string, CareSeverity>,
  escalateTo: 'ASSIGNEE_THEN_MANAGERS' as CareCadenceEscalateTo,
  channels: ['inApp'] as CareCadenceChannel[],
  sources: [] as CareCadenceSource[],
  assignedOnly: true,
  trigger: 'NO_ACTIVITY' as CareCadenceTrigger,
}

interface EditCadenceDialogProps {
  cadence: CareCadence | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditCadenceDialog({ cadence, open, onOpenChange }: EditCadenceDialogProps) {
  const isCreate = cadence == null
  const createCadence = useCreateCareCadence()
  const updateCadence = useUpdateCareCadence()
  const pending = createCadence.isPending || updateCadence.isPending
  const [name, setName] = useState('')
  const [stages, setStages] = useState<number[]>([])
  const [checkpoints, setCheckpoints] = useState<number[]>([])
  const [severityByCheckpoint, setSeverityByCheckpoint] = useState<Record<string, CareSeverity>>({})
  const [escalateTo, setEscalateTo] = useState<CareCadenceEscalateTo>('ASSIGNEE_THEN_MANAGERS')
  const [channels, setChannels] = useState<CareCadenceChannel[]>(['inApp'])
  const [sources, setSources] = useState<CareCadenceSource[]>([])
  const [assignedOnly, setAssignedOnly] = useState(true)
  const [trigger, setTrigger] = useState<CareCadenceTrigger>('NO_ACTIVITY')
  const [newDay, setNewDay] = useState('')

  // Seed the form when the dialog opens, or when it's pointed at a
  // different cadence. Keyed on the id rather than the cadence object so a
  // background refetch can't wipe edits the user is part-way through.
  const seedKey = `${open ? 'open' : 'closed'}:${cadence?.id ?? 'new'}`
  const [seededKey, setSeededKey] = useState(seedKey)
  if (seedKey !== seededKey) {
    setSeededKey(seedKey)
    if (open) {
      if (cadence) {
        setName(cadence.name)
        setStages([...cadence.stages])
        setCheckpoints([...cadence.checkpoints])
        setSeverityByCheckpoint({ ...cadence.severityByCheckpoint })
        setEscalateTo(cadence.escalateTo)
        setChannels([...cadence.channels])
        setSources([...cadence.sources])
        setAssignedOnly(cadence.assignedOnly)
        setTrigger(cadence.trigger)
      } else {
        setName(CREATE_DEFAULTS.name)
        setStages([...CREATE_DEFAULTS.stages])
        setCheckpoints([...CREATE_DEFAULTS.checkpoints])
        setSeverityByCheckpoint({ ...CREATE_DEFAULTS.severityByCheckpoint })
        setEscalateTo(CREATE_DEFAULTS.escalateTo)
        setChannels([...CREATE_DEFAULTS.channels])
        setSources([...CREATE_DEFAULTS.sources])
        setAssignedOnly(CREATE_DEFAULTS.assignedOnly)
        setTrigger(CREATE_DEFAULTS.trigger)
      }
      setNewDay('')
    }
  }

  function toggleStage(status: number) {
    setStages((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status].sort((a, b) => a - b),
    )
  }

  function toggleChannel(channel: CareCadenceChannel) {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel],
    )
  }

  function toggleSource(source: CareCadenceSource) {
    setSources((prev) =>
      prev.includes(source) ? prev.filter((s) => s !== source) : [...prev, source],
    )
  }

  function removeCheckpoint(day: number) {
    setCheckpoints((prev) => prev.filter((d) => d !== day))
    setSeverityByCheckpoint((prev) => {
      const next = { ...prev }
      delete next[String(day)]
      return next
    })
  }

  function addCheckpoint() {
    const day = Number(newDay)
    if (!Number.isInteger(day) || day < 1) return
    if (checkpoints.includes(day)) {
      setNewDay('')
      return
    }
    setCheckpoints((prev) => [...prev, day].sort((a, b) => a - b))
    setSeverityByCheckpoint((prev) => ({
      ...prev,
      [String(day)]: prev[String(day)] ?? 'NUDGE',
    }))
    setNewDay('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || stages.length === 0 || checkpoints.length === 0 || channels.length === 0) return

    const mapping: Record<string, CareSeverity> = {}
    for (const day of checkpoints) {
      mapping[String(day)] = severityByCheckpoint[String(day)] ?? 'NUDGE'
    }

    if (isCreate || !cadence) {
      const payload: CreateCareCadencePayload = {
        name: trimmed,
        enabled: true,
        stages,
        checkpoints,
        severityByCheckpoint: mapping,
        escalateTo,
        channels,
        sources,
        assignedOnly,
        trigger,
      }
      createCadence.mutate(payload, { onSuccess: () => onOpenChange(false) })
      return
    }

    const payload: UpdateCareCadencePayload = {
      name: trimmed,
      stages,
      checkpoints,
      severityByCheckpoint: mapping,
      escalateTo,
      channels,
      sources,
      assignedOnly,
    }

    updateCadence.mutate(
      { cadenceId: cadence.id, payload },
      { onSuccess: () => onOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>{isCreate ? 'New cadence' : 'Edit cadence'}</DialogTitle>
            <DialogDescription>
              {isCreate
                ? 'Add a follow-up policy. Stages cannot overlap another enabled cadence.'
                : `${cadence.key} · trigger is ${cadence.trigger} and cannot be changed.`}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Name
              </label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            {isCreate && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Trigger
                </label>
                <Select value={trigger} onValueChange={(v) => setTrigger(v as CareCadenceTrigger)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRIGGER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Stages
              </legend>
              <div className="flex flex-wrap gap-3">
                {STAGE_OPTIONS.map((status) => (
                  <label key={status} className="flex items-center gap-2 text-sm text-body">
                    <Checkbox
                      checked={stages.includes(status)}
                      onCheckedChange={() => toggleStage(status)}
                    />
                    {STATUS_TO_STAGE[status]}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Checkpoints
              </legend>
              <div className="flex flex-col gap-2">
                {checkpoints.map((day) => (
                  <div key={day} className="flex items-center gap-2">
                    <span className="w-16 text-sm font-medium text-heading">Day {day}</span>
                    <Select
                      value={severityByCheckpoint[String(day)] ?? 'NUDGE'}
                      onValueChange={(v) =>
                        setSeverityByCheckpoint((prev) => ({ ...prev, [String(day)]: v as CareSeverity }))
                      }
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SEVERITIES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <button
                      type="button"
                      onClick={() => removeCheckpoint(day)}
                      className="rounded-lg p-1.5 text-subtle hover:bg-surface-hover hover:text-body"
                      aria-label={`Remove day ${day}`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Add day"
                  value={newDay}
                  onChange={(e) => setNewDay(e.target.value)}
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={addCheckpoint}
                  className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-body hover:bg-surface-hover"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Escalate to
              </label>
              <Select value={escalateTo} onValueChange={(v) => setEscalateTo(v as CareCadenceEscalateTo)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESCALATE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Channels
              </legend>
              <div className="flex flex-wrap gap-3">
                {CHANNEL_OPTIONS.map((channel) => (
                  <label key={channel} className="flex items-center gap-2 text-sm text-body">
                    <Checkbox
                      checked={channels.includes(channel)}
                      onCheckedChange={() => toggleChannel(channel)}
                    />
                    {channel}
                  </label>
                ))}
              </div>
              <p className="text-xs text-subtle">Only in-app delivery is fully operational today.</p>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Sources
              </legend>
              <div className="flex flex-wrap gap-3">
                {SOURCE_OPTIONS.map((source) => (
                  <label key={source} className="flex items-center gap-2 text-sm text-body">
                    <Checkbox
                      checked={sources.includes(source)}
                      onCheckedChange={() => toggleSource(source)}
                    />
                    {source}
                  </label>
                ))}
              </div>
              <p className="text-xs text-subtle">Leave all unchecked to include every source.</p>
            </fieldset>

            <label className="flex items-center gap-2 text-sm text-body">
              <Checkbox checked={assignedOnly} onCheckedChange={(v) => setAssignedOnly(v === true)} />
              Assigned contacts only
            </label>
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                pending ||
                !name.trim() ||
                stages.length === 0 ||
                checkpoints.length === 0 ||
                channels.length === 0
              }
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? 'Saving…' : isCreate ? 'Create cadence' : 'Save cadence'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

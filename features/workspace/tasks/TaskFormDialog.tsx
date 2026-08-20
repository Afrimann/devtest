'use client'

import { useEffect, useMemo, useState } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useContacts } from '@/lib/hooks/useContacts'
import { useMembers } from '@/lib/hooks/useTeams'
import { useCreateTask, useUpdateTask } from '@/lib/hooks/useTasks'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { CreateTaskPayload, Task, TaskType, UpdateTaskPayload } from '@/lib/types/task.types'
import { TASK_TYPES, TASK_TYPE_LABELS } from '@/lib/types/task.types'
import { fromDatetimeLocalValue, toDatetimeLocalValue } from './task-format'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
}

function contactLabel(c: { firstName: string; lastName?: string; phone?: string }) {
  const name = [c.firstName, c.lastName].filter(Boolean).join(' ')
  return c.phone ? `${name} · ${c.phone}` : name
}

export default function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  const isEdit = !!task
  const workspaceId = useWorkspaceStore((s) => s.workspace?.id)
  const { data: contactsData } = useContacts({ limit: 1000, offset: 0 })
  const { data: membersData } = useMembers(workspaceId)
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const pending = createTask.isPending || updateTask.isPending

  const contacts = contactsData?.data ?? []
  const members = useMemo(
    () => (membersData?.data ?? []).filter((m) => !m.isInvited),
    [membersData],
  )

  const [title, setTitle] = useState('')
  const [type, setType] = useState<TaskType>('CALL')
  const [dueAtLocal, setDueAtLocal] = useState('')
  const [contactId, setContactId] = useState('')
  const [assignedMemberId, setAssignedMemberId] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    if (task) {
      setTitle(task.title)
      setType(task.type)
      setDueAtLocal(toDatetimeLocalValue(task.dueAt))
      setContactId(task.contactId)
      setAssignedMemberId(task.assignedMemberId)
      setNotes(task.notes ?? '')
    } else {
      setTitle('')
      setType('CALL')
      setDueAtLocal('')
      setContactId('')
      setAssignedMemberId('')
      setNotes('')
    }
  }, [open, task])

  const canSubmit =
    title.trim().length > 0 && !!contactId && !!assignedMemberId && !pending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return

    const dueAt = fromDatetimeLocalValue(dueAtLocal)

    if (isEdit && task) {
      const payload: UpdateTaskPayload = {
        title: title.trim(),
        type,
        contactId,
        assignedMemberId,
        notes: notes.trim() || null,
        dueAt,
      }
      updateTask.mutate({ taskId: task.id, payload }, { onSuccess: () => onOpenChange(false) })
      return
    }

    const payload: CreateTaskPayload = {
      title: title.trim(),
      type,
      contactId,
      assignedMemberId,
    }
    if (notes.trim()) payload.notes = notes.trim()
    if (dueAt) payload.dueAt = dueAt
    createTask.mutate(payload, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>{isEdit ? 'Edit task' : 'New task'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Update details, contact, or assignee. A contact is always required. Change status from the task detail view.'
                : 'Create a follow-up task linked to a contact and assigned to one team member.'}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Title <span className="text-destructive">*</span>
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. First follow-up call"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Type <span className="text-destructive">*</span>
                </label>
                <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {TASK_TYPE_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Due
                </label>
                <Input
                  type="datetime-local"
                  value={dueAtLocal}
                  onChange={(e) => setDueAtLocal(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Contact <span className="text-destructive">*</span>
              </label>
              <Select value={contactId || undefined} onValueChange={setContactId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a contact" />
                </SelectTrigger>
                <SelectContent>
                  {contacts.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {contactLabel(c)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Assignee <span className="text-destructive">*</span>
              </label>
              <Select value={assignedMemberId || undefined} onValueChange={setAssignedMemberId}>
                <SelectTrigger>
                  <SelectValue placeholder="Assign one member" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.username || m.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-subtle">A task can only be assigned to one workspace member.</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Notes
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional details"
                rows={3}
              />
            </div>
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
              disabled={!canSubmit}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? 'Saving…' : isEdit ? 'Save task' : 'Create task'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

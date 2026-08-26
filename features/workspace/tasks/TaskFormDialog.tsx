'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Combobox, type ComboboxOption } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useContacts } from '@/lib/hooks/useContacts'
import { useMembers } from '@/lib/hooks/useTeams'
import { useCreateTask, useUpdateTask } from '@/lib/hooks/useTasks'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { initials } from '@/lib/utils'
import type { CreateTaskPayload, Task, TaskType, UpdateTaskPayload } from '@/lib/types/task.types'
import DueAtField from './DueAtField'
import TaskTypePicker from './TaskTypePicker'
import { fromDatetimeLocalValue, toDatetimeLocalValue } from './task-format'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
}

export default function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  const isEdit = !!task
  const workspaceId = useWorkspaceStore((s) => s.workspace?.id)
  const { data: contactsData, isLoading: contactsLoading } = useContacts({ limit: 1000, offset: 0 })
  const { data: membersData, isLoading: membersLoading } = useMembers(workspaceId)
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const pending = createTask.isPending || updateTask.isPending

  const contactOptions: ComboboxOption[] = useMemo(
    () =>
      (contactsData?.data ?? []).map((c) => {
        const name = [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Unnamed'
        return {
          value: c.id,
          label: name,
          hint: c.phone || c.email || undefined,
          // Searchable but not shown, so "0712..." or an email still finds them.
          keywords: [c.phone, c.email, c.city].filter(Boolean).join(' '),
          icon: (
            <Avatar className="h-6 w-6 shrink-0">
              <AvatarFallback className="bg-success-muted text-success-text text-sm">
                {initials(c.firstName, c.lastName)}
              </AvatarFallback>
            </Avatar>
          ),
        }
      }),
    [contactsData],
  )

  const memberOptions: ComboboxOption[] = useMemo(
    () =>
      (membersData?.data ?? [])
        .filter((m) => !m.isInvited)
        .map((m) => {
          const name = m.username || m.email
          return {
            value: m.id,
            label: name,
            hint: m.username ? m.email : undefined,
            keywords: m.email,
            icon: (
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={m.image ?? undefined} alt="" />
                <AvatarFallback className="bg-surface-hover text-body text-sm">
                  {name.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ),
          }
        }),
    [membersData],
  )

  const [title, setTitle] = useState('')
  const [type, setType] = useState<TaskType>('CALL')
  const [dueAtLocal, setDueAtLocal] = useState('')
  const [contactId, setContactId] = useState('')
  const [assignedMemberId, setAssignedMemberId] = useState('')
  const [notes, setNotes] = useState('')

  // Seed the form when the dialog opens, or when it is pointed at a different
  // task. Keyed on the id rather than the task object so a background refetch
  // cannot wipe edits the user is part-way through.
  const seedKey = `${open ? 'open' : 'closed'}:${task?.id ?? 'new'}`
  const [seededKey, setSeededKey] = useState(seedKey)
  if (seedKey !== seededKey) {
    setSeededKey(seedKey)
    if (open) {
      setTitle(task?.title ?? '')
      setType(task?.type ?? 'CALL')
      setDueAtLocal(toDatetimeLocalValue(task?.dueAt ?? null))
      setContactId(task?.contactId ?? '')
      setAssignedMemberId(task?.assignedMemberId ?? '')
      setNotes(task?.notes ?? '')
    }
  }

  const canSubmit =
    title.trim().length > 0 && !!contactId && !!assignedMemberId && !pending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return

    const dueAt = fromDatetimeLocalValue(dueAtLocal)

    // The datetime-local `min` floor stops new past values from being
    // picked, but a pasted value or a browser that ignores `min` could still
    // slip one through — only enforced when the date actually changed, so
    // editing an already-overdue task's other fields isn't blocked by its
    // own unmodified due date.
    const dueAtWasChanged = dueAtLocal !== toDatetimeLocalValue(task?.dueAt ?? null)
    if (dueAtWasChanged && dueAt && new Date(dueAt).getTime() < Date.now()) {
      toast.error('Due date and time cannot be in the past.')
      return
    }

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
              <label
                htmlFor="task-title"
                className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Title <span className="text-destructive">*</span>
              </label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. First follow-up call"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Type <span className="text-destructive">*</span>
              </label>
              <TaskTypePicker value={type} onChange={setType} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-contact"
                className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Contact <span className="text-destructive">*</span>
              </label>
              <Combobox
                id="task-contact"
                options={contactOptions}
                value={contactId || undefined}
                onChange={setContactId}
                isLoading={contactsLoading}
                placeholder="Select a contact"
                searchPlaceholder="Search by name, phone or email..."
                emptyText="No contacts match that search."
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-assignee"
                className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Assignee <span className="text-destructive">*</span>
              </label>
              <Combobox
                id="task-assignee"
                options={memberOptions}
                value={assignedMemberId || undefined}
                onChange={setAssignedMemberId}
                isLoading={membersLoading}
                placeholder="Assign one member"
                searchPlaceholder="Search members..."
                emptyText="No members match that search."
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Due
              </label>
              <DueAtField value={dueAtLocal} onChange={setDueAtLocal} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-notes"
                className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Notes
              </label>
              <Textarea
                id="task-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional details"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {pending ? 'Saving…' : isEdit ? 'Save task' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

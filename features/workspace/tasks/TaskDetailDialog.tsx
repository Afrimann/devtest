'use client'

import { useMemo, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useDeleteTask, useTask, useUpdateTaskStatus } from '@/lib/hooks/useTasks'
import type { Task, TaskStatus } from '@/lib/types/task.types'
import { TASK_STATUS, TASK_STATUSES, TASK_STATUS_LABELS } from '@/lib/types/task.types'
import {
  contactBriefLabel,
  formatTaskDueAt,
  isTaskOverdue,
  taskStatusLabel,
  taskTypeLabel,
  userBriefLabel,
} from './task-format'

interface TaskDetailDialogProps {
  taskId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (task: Task) => void
  isOwner: boolean
  hasUpdatePerm: boolean
  currentMemberId?: string
  currentUserId?: string
  canDelete: boolean
}

function canMutateTask(
  task: Task | undefined,
  opts: {
    isOwner: boolean
    hasUpdatePerm: boolean
    currentMemberId?: string
    currentUserId?: string
  },
): boolean {
  if (opts.isOwner || opts.hasUpdatePerm) return true
  if (!task) return false
  if (opts.currentMemberId && task.assignedMemberId === opts.currentMemberId) return true
  if (opts.currentUserId && task.createdByUserId === opts.currentUserId) return true
  return false
}

export default function TaskDetailDialog({
  taskId,
  open,
  onOpenChange,
  onEdit,
  isOwner,
  hasUpdatePerm,
  currentMemberId,
  currentUserId,
  canDelete,
}: TaskDetailDialogProps) {
  const { data, isLoading, isError } = useTask(open ? (taskId ?? undefined) : undefined)
  const deleteTask = useDeleteTask()
  const updateStatus = useUpdateTaskStatus()
  const task = data?.data
  const canUpdate = canMutateTask(task, {
    isOwner,
    hasUpdatePerm,
    currentMemberId,
    currentUserId,
  })

  const [nextStatus, setNextStatus] = useState<TaskStatus>(TASK_STATUS.OPEN)
  const [statusNote, setStatusNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Seed the status picker when a different task is opened. Keyed on the id
  // rather than the task object: a background refetch returns a new object
  // every time, which previously discarded the status and note in progress.
  const [seededTaskId, setSeededTaskId] = useState<string | undefined>(task?.id)
  if (task && task.id !== seededTaskId) {
    setSeededTaskId(task.id)
    setNextStatus(task.status)
    setStatusNote('')
  }

  const history = useMemo(() => {
    if (!task?.statusHistory) return []
    return [...task.statusHistory].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }, [task])

  const statusDirty = !!task && nextStatus !== task.status

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        <DialogHeader>
          <div className="min-w-0 flex-1">
            {/* Title and description stay mounted for Radix/a11y; while the
                task loads they are visually replaced by shape-matched bars. */}
            <DialogTitle className={task ? undefined : 'sr-only'}>
              {task?.title ?? 'Task'}
            </DialogTitle>
            <DialogDescription className={task ? undefined : 'sr-only'}>
              {task
                ? `${taskTypeLabel(task.type)} · ${taskStatusLabel(task.status)}${
                    isTaskOverdue(task) ? ' · Overdue' : ''
                  }`
                : 'Task details'}
            </DialogDescription>
            {!task && (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            )}
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4 flex flex-col gap-5">
          {isLoading && (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}

          {isError && (
            <p className="text-sm text-muted-foreground">Could not load this task.</p>
          )}

          {task && (
            <>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Contact
                  </dt>
                  <dd className="mt-1 font-medium text-heading">
                    {contactBriefLabel(task.contact)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Assignee
                  </dt>
                  <dd className="mt-1 font-medium text-heading">
                    {userBriefLabel(task.assignedMember)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Due
                  </dt>
                  <dd className="mt-1 font-medium text-heading">{formatTaskDueAt(task.dueAt)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Created by
                  </dt>
                  <dd className="mt-1 font-medium text-heading">
                    {userBriefLabel(task.createdBy)}
                  </dd>
                </div>
              </dl>

              {task.notes ? (
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Notes
                  </p>
                  <p className="mt-1 text-sm text-body whitespace-pre-wrap">{task.notes}</p>
                </div>
              ) : null}

              {canUpdate && (
                <div className="rounded-xl border border-border bg-surface-muted/50 p-3 flex flex-col gap-3">
                  <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Change status
                  </p>
                  <Select
                    value={String(nextStatus)}
                    onValueChange={(v) => setNextStatus(Number(v) as TaskStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUSES.map((s) => (
                        <SelectItem key={s} value={String(s)}>
                          {TASK_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {statusDirty && (
                    <>
                      <Input
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                        placeholder="Optional note"
                      />
                      <Button
                        className="self-start"
                        disabled={updateStatus.isPending}
                        onClick={() =>
                          updateStatus.mutate({
                            taskId: task.id,
                            payload: {
                              status: nextStatus,
                              note: statusNote.trim() || null,
                            },
                          })
                        }
                      >
                        {updateStatus.isPending ? 'Updating…' : 'Update status'}
                      </Button>
                    </>
                  )}
                </div>
              )}

              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                  Status history
                </p>
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No status changes recorded yet.</p>
                ) : (
                  <ol className="relative flex flex-col gap-4 border-l border-border-subtle pl-4">
                    {history.map((entry) => (
                      <li key={entry.id} className="relative">
                        <span
                          className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        />
                        <p className="text-sm font-semibold text-heading">
                          {entry.fromStatus
                            ? `${taskStatusLabel(entry.fromStatus)} → ${taskStatusLabel(entry.toStatus)}`
                            : taskStatusLabel(entry.toStatus)}
                        </p>
                        <p className="text-sm text-subtle mt-0.5">
                          {new Date(entry.createdAt).toLocaleString()} ·{' '}
                          {userBriefLabel(entry.changedBy)}
                        </p>
                        {entry.note ? (
                          <p className="mt-1 text-sm text-muted-foreground">{entry.note}</p>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          )}
        </div>

        <DialogFooter className="justify-between gap-2 flex-wrap">
          {canDelete && task ? (
            <Button
              variant="outline"
              disabled={deleteTask.isPending}
              onClick={() => setConfirmDelete(true)}
              className="border-destructive text-destructive hover:bg-destructive-muted"
            >
              {deleteTask.isPending ? 'Deleting…' : 'Delete'}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            {canUpdate && task && (
              <Button
                onClick={() => {
                  onOpenChange(false)
                  onEdit(task)
                }}
              >
                Edit
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>

      {/* Delete confirmation — shadcn dialog, replacing the browser confirm() */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div>
              <DialogTitle>Delete task</DialogTitle>
              <DialogDescription>
                This permanently deletes “{task?.title}” and its status history. This action cannot
                be undone.
              </DialogDescription>
            </div>
            <DialogCloseButton />
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteTask.isPending}
              onClick={() => {
                if (!task) return
                deleteTask.mutate(task.id, {
                  onSuccess: () => {
                    setConfirmDelete(false)
                    onOpenChange(false)
                  },
                })
              }}
            >
              {deleteTask.isPending ? 'Deleting…' : 'Delete task'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}

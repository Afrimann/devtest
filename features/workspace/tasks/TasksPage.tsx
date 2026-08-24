'use client'

import { useMemo, useState } from 'react'
import { ClipboardCheck, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorState } from '@/components/ui/error-state'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useTasks, useTaskStatusCounts, useUpdateTaskStatus } from '@/lib/hooks/useTasks'
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue'
import { useUserStore } from '@/lib/stores/user.store'
import { FULL_TASK_LIST_LIMIT } from '@/lib/repositories/task.repository'
import type { Task } from '@/lib/types/task.types'
import { TASK_STATUS } from '@/lib/types/task.types'
import TaskDetailDialog from './TaskDetailDialog'
import TaskFormDialog from './TaskFormDialog'
import TaskRow from './TaskRow'
import TaskStatRail from './TaskStatRail'
import TasksPageSkeleton from './TasksPageSkeleton'
import TasksToolbar, {
  type AssigneeFilter,
  type StatusFilter,
  type TaskSort,
  type TypeFilter,
} from './TasksToolbar'
import { groupTasks } from './task-grouping'

export default function TasksPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>('all')
  const [sort, setSort] = useState<TaskSort>('due')
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)

  const { member, isLoading: memberLoading } = useCurrentMember()
  const userId = useUserStore((s) => s.user?.id)
  const updateStatus = useUpdateTaskStatus()

  // `assignedMemberId` is a workspace *member* id, not a user id — filtering
  // by the user id silently matched nothing.
  const currentMemberId = member?.id

  const facetFilters = useMemo(
    () => ({
      q: debouncedSearch.trim() || undefined,
      type: typeFilter === 'ALL' ? undefined : typeFilter,
      assignedMemberId: assigneeFilter === 'mine' ? currentMemberId : undefined,
    }),
    [debouncedSearch, typeFilter, assigneeFilter, currentMemberId],
  )

  const { counts, isLoading: countsLoading } = useTaskStatusCounts(facetFilters)

  const { data, isLoading, isError, error } = useTasks({
    ...facetFilters,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    limit: FULL_TASK_LIST_LIMIT,
    offset: 0,
  })

  const isOwner = !memberLoading && !!member?.isOwner
  const hasUpdatePerm = !memberLoading && !!member?.permissions.includes('TASK_UPDATE')
  const canCreate = isOwner || (!memberLoading && !!member?.permissions.includes('TASK_CREATE'))
  const canDelete = isOwner || (!memberLoading && !!member?.permissions.includes('TASK_DELETE'))

  const tasks = useMemo(() => data?.data ?? [], [data])

  const groups = useMemo(() => {
    if (sort === 'created') {
      const byNewest = [...tasks].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      return [{ bucket: 'later' as const, label: 'Recently added', tasks: byNewest }]
    }
    return groupTasks(tasks)
  }, [tasks, sort])

  const hasAnyTasks = counts.all > 0
  const filtersActive =
    statusFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    assigneeFilter !== 'all' ||
    debouncedSearch.trim().length > 0

  function canToggle(task: Task): boolean {
    if (isOwner || hasUpdatePerm) return true
    if (currentMemberId && task.assignedMemberId === currentMemberId) return true
    return !!userId && task.createdByUserId === userId
  }

  function handleToggleComplete(task: Task) {
    const nextStatus =
      task.status === TASK_STATUS.COMPLETED ? TASK_STATUS.OPEN : TASK_STATUS.COMPLETED
    updateStatus.mutate({ taskId: task.id, payload: { status: nextStatus, note: null } })
  }

  function clearFilters() {
    setStatusFilter('ALL')
    setTypeFilter('ALL')
    setAssigneeFilter('all')
    setSearch('')
  }

  function openCreate() {
    setEditing(null)
    setCreateOpen(true)
  }

  if (isLoading && countsLoading) return <TasksPageSkeleton />

  return (
    <div
      className="flex flex-col min-h-0 flex-1 overflow-y-auto"
      style={{ backgroundColor: 'var(--color-surface-muted)' }}
    >
      <div className="p-4 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-bold text-lg text-heading">Tasks</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Call, visit, message, and prayer follow-ups linked to contacts.
            </p>
          </div>
          {canCreate && (
            <Button onClick={openCreate} className="shrink-0">
              <Plus size={15} strokeWidth={2.5} />
              New task
            </Button>
          )}
        </div>

        <TaskStatRail
          value={statusFilter}
          onChange={setStatusFilter}
          counts={counts}
          isLoading={countsLoading}
        />

        <TasksToolbar
          search={search}
          onSearchChange={setSearch}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          assigneeFilter={assigneeFilter}
          onAssigneeFilterChange={setAssigneeFilter}
          sort={sort}
          onSortChange={setSort}
        />

        {isError ? (
          <ErrorState
            error={error}
            fallbackMessage="Could not load tasks. Please refresh and try again."
          />
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-surface py-16 text-center">
            <div
              className="flex items-center justify-center rounded-2xl"
              style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
            >
              <ClipboardCheck size={26} className="text-success-text" />
            </div>
            <div>
              <p className="text-base font-semibold text-heading">
                {hasAnyTasks ? 'No matching tasks' : 'No tasks yet'}
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {hasAnyTasks
                  ? 'Try a different status, type, or search.'
                  : 'Create a call, visit, message, or prayer task and link it to a contact.'}
              </p>
            </div>
            {hasAnyTasks && filtersActive ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              canCreate &&
              !hasAnyTasks && (
                <Button onClick={openCreate}>
                  <Plus size={15} strokeWidth={2.5} />
                  Create task
                </Button>
              )
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border-card bg-surface">
            {groups.map((group) => (
              <section key={group.bucket}>
                <div className="flex items-center justify-between border-b border-border-subtle bg-surface-muted px-4 py-2">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-subtle">
                    {group.label}
                  </h2>
                  <span className="text-sm font-medium text-subtle tabular-nums">
                    {group.tasks.length}
                  </span>
                </div>
                <div className="divide-y divide-border-subtle">
                  {group.tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onOpen={(t) => setSelectedId(t.id)}
                      onToggleComplete={canToggle(task) ? handleToggleComplete : undefined}
                      isUpdating={updateStatus.isPending}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <TaskFormDialog
        open={createOpen || editing != null}
        onOpenChange={(open) => {
          if (open) return
          setCreateOpen(false)
          setEditing(null)
        }}
        task={editing}
      />

      <TaskDetailDialog
        taskId={selectedId}
        open={selectedId != null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onEdit={(task) => {
          setSelectedId(null)
          setEditing(task)
        }}
        isOwner={isOwner}
        hasUpdatePerm={hasUpdatePerm}
        currentMemberId={currentMemberId}
        currentUserId={userId}
        canDelete={canDelete}
      />
    </div>
  )
}

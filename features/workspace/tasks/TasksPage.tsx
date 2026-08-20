'use client'

import { useMemo, useState } from 'react'
import { ClipboardCheck, Plus } from 'lucide-react'
import { ErrorState } from '@/components/ui/error-state'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useTasks } from '@/lib/hooks/useTasks'
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue'
import { useUserStore } from '@/lib/stores/user.store'
import type { Task } from '@/lib/types/task.types'
import { TASK_STATUS, TASK_STATUSES, TASK_TYPES } from '@/lib/types/task.types'
import TaskCard from './TaskCard'
import TaskDetailDialog from './TaskDetailDialog'
import TaskFormDialog from './TaskFormDialog'
import TasksPageSkeleton from './TasksPageSkeleton'
import TasksToolbar, { type AssigneeFilter, type StatusFilter, type TypeFilter } from './TasksToolbar'

export default function TasksPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>('all')
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)

  const { member, isLoading: memberLoading } = useCurrentMember()
  const userId = useUserStore((s) => s.user?.id)

  const { data: allData, isLoading: statsLoading } = useTasks({ limit: 100, offset: 0 })
  const { data, isLoading, isError, error } = useTasks({
    q: debouncedSearch.trim() || undefined,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    type: typeFilter === 'ALL' ? undefined : typeFilter,
    assignedMemberId: assigneeFilter === 'mine' ? userId : undefined,
    limit: 100,
    offset: 0,
  })

  const isOwner = !memberLoading && !!member?.isOwner
  const hasUpdatePerm = !memberLoading && !!member?.permissions.includes('TASK_UPDATE')
  const canCreate =
    isOwner || (!memberLoading && !!member?.permissions.includes('TASK_CREATE'))
  const canDelete =
    isOwner || (!memberLoading && !!member?.permissions.includes('TASK_DELETE'))

  const allTasks = useMemo(() => allData?.data ?? [], [allData])
  const tasks = data?.data ?? []

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allTasks.length }
    for (const status of TASK_STATUSES) {
      counts[status] = allTasks.filter((t) => t.status === status).length
    }
    return counts
  }, [allTasks])

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allTasks.length }
    for (const type of TASK_TYPES) {
      counts[type] = allTasks.filter((t) => t.type === type).length
    }
    return counts
  }, [allTasks])

  const stats = [
    { label: 'Total', value: allTasks.length },
    { label: 'Open', value: statusCounts[TASK_STATUS.OPEN] ?? 0 },
    { label: 'In progress', value: statusCounts[TASK_STATUS.IN_PROGRESS] ?? 0 },
    { label: 'Completed', value: statusCounts[TASK_STATUS.COMPLETED] ?? 0 },
  ]

  if (isLoading && statsLoading) return <TasksPageSkeleton />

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
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setCreateOpen(true)
              }}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors shrink-0"
            >
              <Plus size={15} strokeWidth={2.5} />
              New task
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border-card bg-surface px-4 py-3"
            >
              <p className="text-xl font-bold text-heading">{s.value}</p>
              <p className="text-sm text-subtle mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <TasksToolbar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          statusCounts={statusCounts}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          typeCounts={typeCounts}
          assigneeFilter={assigneeFilter}
          onAssigneeFilterChange={setAssigneeFilter}
        />

        {isError ? (
          <ErrorState
            error={error}
            fallbackMessage="Could not load tasks. Please refresh and try again."
          />
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-white py-20 text-center">
            <div
              className="flex items-center justify-center rounded-2xl"
              style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
            >
              <ClipboardCheck size={26} className="text-success-text" />
            </div>
            <div>
              <p className="text-sm font-semibold text-heading">
                {allTasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {allTasks.length === 0
                  ? 'Create a call, visit, message, or prayer task and link it to a contact.'
                  : 'Try a different status, type, or search.'}
              </p>
            </div>
            {canCreate && allTasks.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null)
                  setCreateOpen(true)
                }}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark"
              >
                <Plus size={15} strokeWidth={2.5} />
                Create task
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onOpen={(t) => setSelectedId(t.id)} />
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
        currentMemberId={member?.id}
        currentUserId={userId}
        canDelete={canDelete}
      />
    </div>
  )
}

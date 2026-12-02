'use client'

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const BADGE_TONES: Record<BadgeTone, string> = {
  success: 'bg-success-muted text-success-text',
  warning: 'bg-warning-muted text-warning-text',
  danger: 'bg-destructive-muted text-destructive',
  info: 'bg-primary/10 text-primary',
  neutral: 'bg-surface-hover text-muted-foreground',
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-primary">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-bold text-heading">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

export function AdminMetricCard({
  label,
  value,
  detail,
  trend,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  trend?: string
  icon: LucideIcon
}) {
  return (
    <div className="rounded-2xl border border-border-card bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-lg font-bold text-heading">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-muted text-primary">
          <Icon size={18} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        {trend && (
          <span className="rounded-full bg-success-muted px-2 py-0.5 text-sm font-semibold text-success-text">
            {trend}
          </span>
        )}
        <span className="text-sm text-muted-foreground">{detail}</span>
      </div>
    </div>
  )
}

export function AdminBadge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: BadgeTone
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold ${BADGE_TONES[tone]}`}
    >
      {children}
    </span>
  )
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-2xl border border-border-card bg-surface ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle px-4 py-4 sm:px-5">
        <div>
          <h3 className="text-base font-semibold text-heading">{title}</h3>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

export function AdminDataTable<T extends { id: string }>({
  columns,
  rows,
  emptyMessage = 'No matching records.',
}: {
  columns: Array<{
    label: string
    render: (row: T) => ReactNode
    className?: string
  }>
  rows: T[]
  emptyMessage?: string
}) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.label} className={column.className}>
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={column.label} className={column.className}>
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-12 text-center text-sm text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export function AdminPreviewDataNotice() {
  const previewMode = useAdminPreview()
  if (previewMode) return null

  return (
    <div className="rounded-xl border border-border-card bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
      Live data is not connected on this screen yet. Open the local admin preview
      to review sample records and the intended layout.
    </div>
  )
}

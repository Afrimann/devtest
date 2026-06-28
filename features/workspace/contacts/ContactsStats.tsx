'use client'

const STAT_COLORS: Record<string, string> = {
  'Total':         'var(--color-heading)',
  'New Contact':   '#3b82f6',
  'Contacted':     '#f97316',
  'Interested':    '#d97706',
  'Discipleship':  '#8b5cf6',
  'Joined Church': '#14b8a6',
}

interface Stat {
  label: string
  value: number
}

interface ContactsStatsProps {
  stats: Stat[]
  isLoading?: boolean
}

export default function ContactsStats({ stats, isLoading }: ContactsStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-x-4 gap-y-3 sm:flex sm:items-center sm:overflow-x-auto sm:scrollbar-hide sm:gap-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: 32, height: 22 }} />
            <div className="rounded animate-pulse bg-surface-hover" style={{ width: 72, height: 11 }} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-3 sm:flex sm:items-center sm:overflow-x-auto sm:scrollbar-hide sm:justify-between sm:gap-8">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col">
          <span
            className="font-bold leading-none"
            style={{ fontSize: 22, color: STAT_COLORS[s.label] ?? 'var(--color-heading)' }}
          >
            {s.value}
          </span>
          <span className="text-sm font-medium text-muted-foreground" style={{ marginTop: 3 }}>
            {s.label}
          </span>
        </div>
      ))}
    </div>
  )
}

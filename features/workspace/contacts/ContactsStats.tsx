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
      <div className="flex items-center overflow-x-auto scrollbar-hide">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center shrink-0">
            {i > 0 && (
              <div
                className="shrink-0"
                style={{ width: 1, height: 36, backgroundColor: 'var(--color-border)', margin: '0 20px' }}
              />
            )}
            <div className="flex flex-col gap-1.5">
              <div className="rounded animate-pulse bg-surface-hover" style={{ width: 32, height: 22 }} />
              <div className="rounded animate-pulse bg-surface-hover" style={{ width: 72, height: 11 }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-8 justify-between overflow-x-auto scrollbar-hide">
      {stats.map((s) => (
        <div key={s.label} className="flex items-center shrink-0">
          <div className="flex flex-col">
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
        </div>
      ))}
    </div>
  )
}

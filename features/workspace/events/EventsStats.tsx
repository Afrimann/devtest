'use client'

interface Stat {
  label: string
  value: number
  color?: string
}

interface EventsStatsProps {
  stats: Stat[]
  isLoading?: boolean
}

export default function EventsStats({ stats, isLoading }: EventsStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-border-card bg-white p-4 h-[74px] animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-border-card bg-white p-4">
          <p className="font-bold leading-none" style={{ fontSize: 22, color: s.color ?? 'var(--color-heading)' }}>
            {s.value}
          </p>
          <p className="text-sm font-medium text-muted-foreground mt-1.5">{s.label}</p>
        </div>
      ))}
    </div>
  )
}

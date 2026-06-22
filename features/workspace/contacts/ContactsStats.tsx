'use client'

interface Stat {
  label: string
  value: number
  active?: boolean
}

interface ContactsStatsProps {
  stats: Stat[]
  activeLabel: string
  onSelect: (label: string) => void
}

export default function ContactsStats({ stats, activeLabel, onSelect }: ContactsStatsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {stats.map((s) => {
        const isActive = s.label === activeLabel
        return (
          <button
            key={s.label}
            onClick={() => onSelect(s.label)}
            className="flex flex-col rounded-xl px-4 py-3 min-w-[100px] transition-all duration-150"
            style={{
              border: `1px solid ${isActive ? '#2E9E52' : '#e5e7eb'}`,
              backgroundColor: isActive ? '#f0fdf4' : '#ffffff',
              boxShadow: isActive ? '0 0 0 1px rgba(46,158,82,0.15)' : 'none',
            }}
          >
            <span className="font-bold" style={{ fontSize: 22, color: isActive ? '#2E9E52' : '#111827' }}>
              {s.value}
            </span>
            <span style={{ fontSize: 12, color: isActive ? '#2E9E52' : '#6b7280', fontWeight: 500 }}>
              {s.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

import type { ContactStage } from '@/lib/types/contact.types'

const stageStyles: Record<ContactStage, { bg: string; dot: string; text: string }> = {
  'New Contact':   { bg: '#eff6ff', dot: '#3b82f6', text: '#1d4ed8' },
  'Contacted':     { bg: '#fff7ed', dot: '#f97316', text: '#c2410c' },
  'Interested':    { bg: '#f0fdfa', dot: '#0d9488', text: '#0f766e' },
  'Discipleship':  { bg: '#f5f3ff', dot: '#8b5cf6', text: '#6d28d9' },
  'Joined Church': { bg: 'var(--color-success-muted)', dot: 'var(--color-primary)', text: 'var(--color-success-text)' },
}

export default function StatusBadge({ stage }: { stage: ContactStage }) {
  const s = stageStyles[stage]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium whitespace-nowrap text-sm"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      <span
        className="rounded-full shrink-0"
        style={{ width: 6, height: 6, backgroundColor: s.dot }}
      />
      {stage}
    </span>
  )
}

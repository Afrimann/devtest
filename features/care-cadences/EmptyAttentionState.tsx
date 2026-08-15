'use client'

import { Bell, HeartHandshake } from 'lucide-react'

export default function EmptyAttentionState({
  title = 'No contacts need attention yet',
  description = 'When care cadences are active, contacts with no follow-up will appear here.',
}: {
  title?: string
  description?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{ backgroundColor: 'var(--color-success-muted)' }}
      >
        <HeartHandshake size={22} className="text-primary" />
      </div>
      <p className="text-sm font-semibold text-heading">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}

export function EmptyBoardHint() {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-surface-muted/50 px-4 py-3">
      <Bell size={16} className="mt-0.5 shrink-0 text-subtle" />
      <p className="text-xs text-muted-foreground leading-relaxed">
        Connect activity tracking to activate. Until then, this board shows the layout for nudges,
        attention, and urgent follow-ups.
      </p>
    </div>
  )
}

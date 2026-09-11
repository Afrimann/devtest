import { Construction, type LucideIcon } from 'lucide-react'

export default function ComingSoonPage({
  icon: Icon = Construction,
  description,
}: {
  icon?: LucideIcon
  description: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-card bg-surface py-24 text-center px-6">
      <div
        className="flex items-center justify-center rounded-2xl"
        style={{ width: 56, height: 56, backgroundColor: 'var(--color-success-muted)' }}
      >
        <Icon size={26} className="text-success-text" />
      </div>
      <div>
        <p className="text-sm font-semibold text-heading">Coming soon</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-md">{description}</p>
      </div>
      <p className="text-sm text-subtle mt-1">Waiting on the backend endpoints for this section.</p>
    </div>
  )
}

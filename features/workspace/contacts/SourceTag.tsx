import type { ContactSource } from '@/lib/types/contact.types'

const sourceStyles: Record<ContactSource, { bg: string; text: string }> = {
  QR:     { bg: 'var(--color-success-muted)', text: 'var(--color-success-text)' },
  MANUAL: { bg: 'var(--color-surface-hover)',  text: 'var(--color-body)' },
  IMPORT: { bg: '#eff6ff', text: '#1d4ed8' },
  EVENT:  { bg: '#f5f3ff', text: '#6d28d9' },
}

export default function SourceTag({ source }: { source: ContactSource }) {
  const s = sourceStyles[source] ?? sourceStyles.MANUAL
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 font-semibold tracking-wide text-sm"
      style={{ backgroundColor: s.bg, color: s.text, letterSpacing: '0.04em' }}
    >
      {source}
    </span>
  )
}

import { STAGE_TO_STATUS } from '@/lib/types/contact.types'
import type { Contact } from '@/lib/types/contact.types'
import type { CareCadence, CareSeverity } from '@/lib/types/care-cadence.types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function contactIdleDays(contact: Contact): number {
  const raw = contact.lastActivityAt ?? contact.statusEnteredAt ?? contact.createdAt
  const start = new Date(raw).getTime()
  if (Number.isNaN(start)) return 0
  return Math.max(0, Math.floor((Date.now() - start) / MS_PER_DAY))
}

export function cadenceForContact(
  contact: Contact,
  cadences: CareCadence[],
): CareCadence | undefined {
  const status = STAGE_TO_STATUS[contact.stage] ?? 1
  return cadences
    .filter((c) => c.enabled && c.stages.includes(status))
    .sort((a, b) => a.sortOrder - b.sortOrder)[0]
}

export function reachedCheckpointDay(idleDays: number, checkpoints: number[]): number | null {
  const sorted = [...checkpoints].filter((d) => d > 0).sort((a, b) => a - b)
  if (sorted.length === 0 || idleDays < sorted[0]) return null
  let reached = sorted[0]
  for (const day of sorted) {
    if (idleDays >= day) reached = day
  }
  return reached
}

export function contactCareSeverity(
  contact: Contact,
  cadences: CareCadence[],
  careState: 'due' | 'overdue',
): CareSeverity {
  if (careState === 'due') return 'NUDGE'

  const cadence = cadenceForContact(contact, cadences)
  const idle = contactIdleDays(contact)
  const day = cadence ? reachedCheckpointDay(idle, cadence.checkpoints) : null
  const mapped = day != null ? cadence?.severityByCheckpoint[String(day)] : undefined

  if (mapped === 'URGENT') return 'URGENT'
  return 'ATTENTION'
}

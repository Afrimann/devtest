/** Types and payloads for Care Cadence APIs — see temp.md / backend contract. */

export type CareCadenceTrigger = 'NO_ACTIVITY' | 'STAGE_STALE'

export type CareCadenceEscalateTo = 'ASSIGNEE' | 'ASSIGNEE_THEN_MANAGERS' | 'MANAGERS'

export type CareSeverity = 'NUDGE' | 'ATTENTION' | 'URGENT'

export type CareCadenceSource = 'MANUAL' | 'QR' | 'EVENT'

export type CareCadenceChannel = 'inApp' | 'email' | 'webPush'

export type CareState = 'due' | 'overdue'

export interface CareCadence {
  id: string
  workspaceId: string
  key: string
  name: string
  enabled: boolean
  sortOrder: number
  stages: number[]
  sources: CareCadenceSource[]
  assignedOnly: boolean
  trigger: CareCadenceTrigger
  checkpoints: number[]
  escalateTo: CareCadenceEscalateTo
  channels: CareCadenceChannel[]
  severityByCheckpoint: Record<string, CareSeverity>
  createdAt: string
  updatedAt: string
}

export type CreateCareCadencePayload = {
  name: string
  enabled?: boolean
  stages: number[]
  sources: CareCadenceSource[]
  assignedOnly: boolean
  trigger: CareCadenceTrigger
  checkpoints: number[]
  escalateTo: CareCadenceEscalateTo
  channels: CareCadenceChannel[]
  severityByCheckpoint: Record<string, CareSeverity>
}

export type UpdateCareCadencePayload = {
  name?: string
  enabled?: boolean
  checkpoints?: number[]
  escalateTo?: CareCadenceEscalateTo
  channels?: CareCadenceChannel[]
  severityByCheckpoint?: Record<string, CareSeverity>
  sources?: CareCadenceSource[]
  assignedOnly?: boolean
  stages?: number[]
}

export type CreateCareCadenceResponse = {
  data: CareCadence
}

export type ListCareCadencesResponse = {
  data: CareCadence[]
}

export type CareCadenceResponse = {
  data: CareCadence
}

export type UpdateCareCadenceResponse = {
  data: CareCadence
}

export type ResetCareCadencesResponse = {
  data: CareCadence[]
}

export type CareSummaryByCadence = {
  key: string
  name: string
  due: number
  overdue: number
}

export type CareSummary = {
  due: number
  overdue: number
  byCadence: CareSummaryByCadence[]
}

export type CareSummaryResponse = {
  data: CareSummary
}

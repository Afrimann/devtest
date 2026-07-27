export type AnalyticsSegment = 'daily' | 'weekly' | 'monthly'

export interface AnalyticsSummaryEntry {
  feature: string
  action: string
  count: number
}

export interface AnalyticsSummaryResponse {
  data: AnalyticsSummaryEntry[]
}

export interface TeamMemberMetrics {
  contactsCreated: number
  contactsViaQr: number
  contactsTotal: number
  statusMoved: number
  contactsUpdated: number
  contactsDeleted: number
  invitesCreated: number
  invitesRevoked: number
}

export interface TeamMemberAnalytics {
  userId: string
  email: string
  username: string
  image: string | null
  isOwner: boolean
  metrics: TeamMemberMetrics
}

export interface TeamAnalyticsResponse {
  data: TeamMemberAnalytics[]
}

export interface MemberAnalyticsResponse {
  data: TeamMemberAnalytics
}

export interface RecentContactAnalytics {
  id: string
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  status: number
  viaQr: boolean
  createdAt: string
  assignedMember?: {
    id: string
    email: string
    username: string
    image: string | null
  } | null
  event?: {
    id: string
    name: string
    date: string
  } | null
}

export interface RecentContactsAnalyticsResponse {
  data: RecentContactAnalytics[]
}

export interface AnalyticsRange {
  from?: string
  to?: string
}

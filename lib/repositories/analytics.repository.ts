import { apiRequest } from '../api/api-client'
import type {
  AnalyticsRange,
  AnalyticsSegment,
  AnalyticsSummaryResponse,
  MemberAnalyticsResponse,
  RecentContactsAnalyticsResponse,
  TeamAnalyticsResponse,
} from '../types/analytics.types'

function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export const analyticsRepository = {
  getSummary: (workspaceId: string, params: AnalyticsRange & { segment?: AnalyticsSegment } = {}) =>
    apiRequest<AnalyticsSummaryResponse>(
      `/api/workspaces/${workspaceId}/analytics/summary${toQueryString(params)}`,
      { authenticated: true },
    ),

  getTeam: (workspaceId: string, params: AnalyticsRange = {}) =>
    apiRequest<TeamAnalyticsResponse>(`/api/workspaces/${workspaceId}/analytics/team${toQueryString(params)}`, {
      authenticated: true,
    }),

  getMember: (workspaceId: string, userId: string, params: AnalyticsRange = {}) =>
    apiRequest<MemberAnalyticsResponse>(
      `/api/workspaces/${workspaceId}/analytics/team/${userId}${toQueryString(params)}`,
      { authenticated: true },
    ),

  getRecentContacts: (workspaceId: string, limit?: number) =>
    apiRequest<RecentContactsAnalyticsResponse>(
      `/api/workspaces/${workspaceId}/analytics/contacts/recent${toQueryString({ limit })}`,
      { authenticated: true },
    ),
}

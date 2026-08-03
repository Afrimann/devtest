import { apiRequest } from '../api/api-client'
import type {
  AnalyticsRange,
  AnalyticsSegment,
  AnalyticsSegmentedSummaryResponse,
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

// The endpoint rejects anything outside 1–50 with a 400, so clamp rather
// than letting a caller's larger request fail the whole query.
export const RECENT_CONTACTS_MAX_LIMIT = 50

export const analyticsRepository = {
  getSummary: (workspaceId: string, params: AnalyticsRange = {}) =>
    apiRequest<AnalyticsSummaryResponse>(
      `/api/workspaces/${workspaceId}/analytics/summary${toQueryString(params)}`,
      { authenticated: true },
    ),

  // Separate from getSummary because the endpoint switches response shape on
  // `segment`, and `from`/`to` are required once it's present — a 400 otherwise.
  getSegmentedSummary: (
    workspaceId: string,
    params: Required<AnalyticsRange> & { segment: AnalyticsSegment },
  ) =>
    apiRequest<AnalyticsSegmentedSummaryResponse>(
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
      `/api/workspaces/${workspaceId}/analytics/contacts/recent${toQueryString({
        limit: limit === undefined ? undefined : Math.min(Math.max(1, limit), RECENT_CONTACTS_MAX_LIMIT),
      })}`,
      { authenticated: true },
    ),
}

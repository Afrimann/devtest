'use client'

import { useQuery } from '@tanstack/react-query'
import { analyticsRepository } from '@/lib/repositories/analytics.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { AnalyticsRange, AnalyticsSegment } from '@/lib/types/analytics.types'

export function useAnalyticsSummary(params: AnalyticsRange = {}) {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['analytics', 'summary', workspace?.id, params],
    queryFn: () => analyticsRepository.getSummary(workspace!.id, params),
    enabled: !!workspace?.id,
    staleTime: 60 * 1000,
  })
}

/**
 * Time-bucketed counts for the dated dashboard charts. `from`/`to` are
 * required by the endpoint whenever a segment is given, so the query stays
 * disabled until the caller has a concrete range.
 *
 * Pass a memoized `range` — rangeFromPreset()/last30Days() build a fresh
 * object each call, which would otherwise change the query key every render.
 */
export function useSegmentedAnalyticsSummary(
  range: AnalyticsRange,
  segment: AnalyticsSegment = 'daily',
) {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { from, to } = range

  return useQuery({
    queryKey: ['analytics', 'summary', 'segmented', workspace?.id, from, to, segment],
    queryFn: () => analyticsRepository.getSegmentedSummary(workspace!.id, { from: from!, to: to!, segment }),
    enabled: !!workspace?.id && !!from && !!to,
    staleTime: 60 * 1000,
  })
}

export function useTeamAnalytics(params: AnalyticsRange = {}) {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['analytics', 'team', workspace?.id, params],
    queryFn: () => analyticsRepository.getTeam(workspace!.id, params),
    enabled: !!workspace?.id,
    staleTime: 60 * 1000,
  })
}

export function useMemberAnalytics(userId: string | undefined, params: AnalyticsRange = {}) {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['analytics', 'team', workspace?.id, userId, params],
    queryFn: () => analyticsRepository.getMember(workspace!.id, userId!, params),
    enabled: !!workspace?.id && !!userId,
    staleTime: 60 * 1000,
  })
}

export function useRecentContactsAnalytics(limit?: number) {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['analytics', 'contacts-recent', workspace?.id, limit],
    queryFn: () => analyticsRepository.getRecentContacts(workspace!.id, limit),
    enabled: !!workspace?.id,
    staleTime: 60 * 1000,
  })
}

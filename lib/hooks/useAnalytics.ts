'use client'

import { useQuery } from '@tanstack/react-query'
import { analyticsRepository } from '@/lib/repositories/analytics.repository'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import type { AnalyticsRange, AnalyticsSegment } from '@/lib/types/analytics.types'

export function useAnalyticsSummary(params: AnalyticsRange & { segment?: AnalyticsSegment } = {}) {
  const workspace = useWorkspaceStore((state) => state.workspace)

  return useQuery({
    queryKey: ['analytics', 'summary', workspace?.id, params],
    queryFn: () => analyticsRepository.getSummary(workspace!.id, params),
    enabled: !!workspace?.id,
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

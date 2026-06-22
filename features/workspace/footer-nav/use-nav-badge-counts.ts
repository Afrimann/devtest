"use client";

import { useQuery } from "@tanstack/react-query";

import type { NavBadgeCounts } from "./bottom-nav.types";

async function fetchNavBadgeCounts(): Promise<NavBadgeCounts> {
  const response = await fetch("/api/nav/badge-counts");

  if (!response.ok) {
    throw new Error("Failed to load navigation badge counts");
  }

  return response.json();
}

/**
 * Polls lightweight unread/pending counts for the bottom nav badges
 * (e.g. the red counter on "More"). Swap fetchNavBadgeCounts for your
 * real endpoint - the rest of the nav only depends on the NavBadgeCounts
 * shape, not on this implementation.
 */
export function useNavBadgeCounts() {
  return useQuery({
    queryKey: ["nav-badge-counts"],
    queryFn: fetchNavBadgeCounts,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

"use client";

import { useMemo } from "react";
import { Church, QrCode, TrendingUp, Users } from "lucide-react";
import { useContacts } from "@/lib/hooks/useContacts";
import { useTeamAnalytics } from "@/lib/hooks/useAnalytics";
import { last30Days } from "@/lib/utils/analytics-range";
import { StatCardData } from "./stat-card.types";

/**
 * Derives the dashboard's 4 stat cards from data already fetched elsewhere
 * in the app — contact totals/stage from useContacts(), QR/submission
 * deltas summed across useTeamAnalytics() — rather than a dedicated
 * dashboard-summary endpoint.
 */
export function useDashboardStats() {
  const contacts = useContacts();
  // Memoized so the {from, to} object (and its React Query key) stays
  // stable across renders — last30Days() computes a fresh timestamp on
  // every call, which would otherwise refetch on every render.
  const range = useMemo(() => last30Days(), []);
  const team = useTeamAnalytics(range);

  const stats = useMemo<StatCardData[] | undefined>(() => {
    if (!contacts.data || !team.data) return undefined;

    const allContacts = contacts.data.data;
    const totalContacts = allContacts.length;
    const joinedChurch = allContacts.filter((c) => c.stage === "Joined Church").length;

    const totals = team.data.data.reduce(
      (acc, member) => ({
        contactsCreated: acc.contactsCreated + member.metrics.contactsCreated,
        contactsViaQr: acc.contactsViaQr + member.metrics.contactsViaQr,
      }),
      { contactsCreated: 0, contactsViaQr: 0 },
    );

    const conversionPercent =
      totals.contactsCreated > 0
        ? Math.round((totals.contactsViaQr / totals.contactsCreated) * 100)
        : 0;

    return [
      {
        key: "contacts",
        label: "Total contacts",
        value: totalContacts.toLocaleString(),
        subtext: `${totals.contactsCreated} in last 30 days`,
        icon: Users,
        tone: "green",
      },
      {
        key: "qr-scans",
        label: "Contacts via QR (30d)",
        value: totals.contactsViaQr.toLocaleString(),
        subtext: `of ${totals.contactsCreated} created`,
        icon: QrCode,
        tone: "green",
      },
      {
        key: "submissions",
        label: "Submissions (30d)",
        value: totals.contactsCreated.toLocaleString(),
        subtext: `${conversionPercent}% via QR`,
        icon: TrendingUp,
        tone: "blue",
      },
      {
        key: "joined-church",
        label: "Joined church",
        value: joinedChurch.toLocaleString(),
        subtext: `of ${totalContacts} total`,
        icon: Church,
        tone: "green",
      },
    ];
  }, [contacts.data, team.data]);

  return {
    data: stats,
    isLoading: contacts.isLoading || team.isLoading,
    isError: contacts.isError || team.isError,
  };
}

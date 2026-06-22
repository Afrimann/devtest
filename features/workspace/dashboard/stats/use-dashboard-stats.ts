"use client";

import { useQuery } from "@tanstack/react-query";

import type { StatCardData } from "@/components/dashboard/stat-cards/stat-card.types";
import { Church, QrCode, TrendingUp, Users } from "lucide-react";

interface DashboardAnalyticsResponse {
  totalContacts: number;
  contactsDeltaThisWeek: number;
  qrScans30d: number;
  qrScansDeltaPercent: number;
  submissions: number;
  conversionPercent: number;
  joinedChurch: number;
  joinedChurchDeltaThisMonth: number;
}

async function fetchDashboardAnalytics(): Promise<DashboardAnalyticsResponse> {
  const response = await fetch("/api/analytics");

  if (!response.ok) {
    throw new Error("Failed to load dashboard analytics");
  }

  return response.json();
}

/** Shapes the raw analytics response into the cards' presentational format. */
function toStatCards(data: DashboardAnalyticsResponse): StatCardData[] {
  return [
    {
      key: "contacts",
      label: "Total contacts",
      value: data.totalContacts.toLocaleString(),
      subtext: `+${data.contactsDeltaThisWeek} this week`,
      icon: Users,
      tone: "green",
    },
    {
      key: "qr-scans",
      label: "QR scans (30d)",
      value: data.qrScans30d.toLocaleString(),
      subtext: `+${data.qrScansDeltaPercent}%`,
      icon: QrCode,
      tone: "green",
    },
    {
      key: "submissions",
      label: "Submissions",
      value: data.submissions.toLocaleString(),
      subtext: `${data.conversionPercent}% conv.`,
      icon: TrendingUp,
      tone: "blue",
    },
    {
      key: "joined-church",
      label: "Joined church",
      value: data.joinedChurch.toLocaleString(),
      subtext: `+${data.joinedChurchDeltaThisMonth} this month`,
      icon: Church,
      tone: "green",
    },
  ];
}

/**
 * Fetches workspace analytics and maps them straight to StatCardData[],
 * so <StatCards stats={data} isLoading={isLoading} /> is the only wiring
 * needed in the dashboard page. Adjust DashboardAnalyticsResponse to match
 * your real /api/analytics shape once it exists.
 */
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardAnalytics,
    select: toStatCards,
    staleTime: 60_000,
  });
}

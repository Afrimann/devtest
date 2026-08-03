import type { Metadata } from "next";
import TeamAnalyticsPage from "@/features/workspace/analytics/TeamAnalyticsPage";

export const metadata: Metadata = { title: "Team Analytics" };

export default function TeamAnalyticsRoute() {
  return <TeamAnalyticsPage />;
}

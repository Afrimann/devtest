import type { Metadata } from "next";
import PipelineAnalyticsPage from "@/features/workspace/analytics/PipelineAnalyticsPage";

export const metadata: Metadata = { title: "Pipeline Analytics" };

export default function PipelineAnalyticsRoute() {
  return <PipelineAnalyticsPage />;
}

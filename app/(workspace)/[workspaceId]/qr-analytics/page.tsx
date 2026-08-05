import type { Metadata } from "next";
import QrAnalyticsPage from "@/features/workspace/analytics/QrAnalyticsPage";

export const metadata: Metadata = { title: "QR Analytics" };

export default function QrAnalyticsRoute() {
  return <QrAnalyticsPage />;
}

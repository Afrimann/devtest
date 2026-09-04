import type { Metadata } from "next";
import EventDetailPage from "@/features/workspace/events/EventDetailPage";

// Browser-tab fallback; the page swaps in the event's name once loaded.
export const metadata: Metadata = { title: "Events" };

export default function EventDetail() {
  return <EventDetailPage />;
}

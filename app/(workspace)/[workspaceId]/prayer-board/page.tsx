import type { Metadata } from "next";
import ComingSoon from "@/features/workspace/ComingSoon";

export const metadata: Metadata = { title: "Prayer Board" };

export default function PrayerBoardPage() {
  return (
    <ComingSoon
      badge="Coming Soon"
      title="Prayer Board"
      description="Keep a shared board of prayer requests from contacts and team members. Mark answered prayers and encourage your team with visible testimonies."
    />
  );
}

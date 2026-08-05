import type { Metadata } from "next";
import ComingSoon from "@/features/workspace/ComingSoon";

export const metadata: Metadata = { title: "Pipeline" };

export default function PipelinePage() {
  return (
    <ComingSoon
      badge="Coming Soon"
      title="Pipeline"
      description="Visualise every contact's journey from first scan to church membership. Move people through stages, assign follow-ups, and spot where contacts drop off."
    />
  );
}

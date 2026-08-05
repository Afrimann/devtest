import type { Metadata } from "next";
import ComingSoon from "@/features/workspace/ComingSoon";

export const metadata: Metadata = { title: "Billing" };

export default function BillingPage() {
  return (
    <ComingSoon
      badge="Coming Soon"
      title="Billing"
      description="Manage your subscription, view invoices, and upgrade your plan as your team grows. All billing will be handled securely in one place."
    />
  );
}

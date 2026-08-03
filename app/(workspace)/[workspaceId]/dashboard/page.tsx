"use client";
import DashboardHeader from "@/features/workspace/DashboardHeader";
import StatCards from "@/features/workspace/dashboard/StatCards";
import ContactsCapturedChart from "@/features/workspace/dashboard/ContactsCapturedChart";
import RecentActivity from "@/features/workspace/dashboard/RecentActivity";
import TeamPerformanceChart from "@/features/workspace/dashboard/TeamPerformanceChart";
import UpcomingFollowUps from "@/features/workspace/dashboard/UpcomingFollowUps";
import RecentContacts from "@/features/workspace/dashboard/RecentContacts";
import { useDashboardStats } from "@/features/workspace/dashboard/stats/use-dashboard-stats";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { ErrorState } from "@/components/ui/error-state";

export default function Dashboard() {
  const user = useUserStore((state) => state.user);
  const workspace = useWorkspaceStore((state) => state.workspace);
  const workspaceName = workspace?.name ?? user?.workspaceName;
  const { data: stats, isLoading: statsLoading, isError: statsError } = useDashboardStats();
  return (
    <>
      <DashboardHeader />
      <div
        className="p-4 sm:p-6 flex flex-col gap-5 flex-1 overflow-y-auto"
        style={{ backgroundColor: "#F7F9F7" }}
      >
        {/* Welcome header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1
              className="font-bold text-2xl sm:text-[26px]"
              style={{ color: "#111827" }}
            >
              Welcome back, {user?.username || user?.email || "User"}!
            </h1>
            <p className="text-base text-muted-foreground">
              Here&apos;s what&apos;s happening in the {workspaceName} workspace
              today.
            </p>
          </div>
        </div>

        {/* Mobile layout */}
        <div className="flex flex-col gap-4 md:hidden">
          {statsError ? (
            <ErrorState error={undefined} fallbackMessage="Could not load your dashboard stats." />
          ) : (
            <StatCards stats={stats} isLoading={statsLoading} />
          )}
          <ContactsCapturedChart />
          <UpcomingFollowUps />
          <RecentActivity />
          <RecentContacts />
        </div>

        {/* Desktop layout */}
        <div className="hidden md:grid md:grid-cols-[1fr_280px] gap-4">
          <div className="flex flex-col gap-4">
            {statsError ? (
              <ErrorState error={undefined} fallbackMessage="Could not load your dashboard stats." />
            ) : (
              <StatCards stats={stats} isLoading={statsLoading} />
            )}
            <ContactsCapturedChart />
            <TeamPerformanceChart />
            <RecentContacts />
          </div>
          <div className="flex flex-col gap-4">
            <RecentActivity />
            <UpcomingFollowUps />
          </div>
        </div>
      </div>
    </>
  );
}

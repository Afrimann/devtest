"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Users, Shield, UserCheck } from "lucide-react";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useUserStore } from "@/lib/stores/user.store";
import { usePermissions, useMembers, useCurrentMember } from "@/lib/hooks/useTeams";
import { ErrorState } from "@/components/ui/error-state";
import { TeamMember, MemberStatus, buildPermissionGroups } from "./types";
import { MemberCard } from "./MemberCard";
import { InviteModal } from "./InviteModal";
import { SummaryCard } from "./SummaryCard";

const fadeSlideDown = {
  hidden: { opacity: 0, y: -12 },
  visible: { opacity: 1, y: 0 },
};

const fadeSlideUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function TeamPage() {
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const workspace = useWorkspaceStore((state) => state.workspace);
  const currentUserEmail = useUserStore((state) => state.user?.email);

  const { data: permissionsData } = usePermissions();
  const allGroups = useMemo(
    () => buildPermissionGroups(permissionsData?.data ?? []),
    [permissionsData],
  );
  const { data: membersData, isLoading: membersLoading, isError: membersError, error: membersErrorObj } = useMembers(
    workspace?.id,
  );
  const { member: currentMember, isLoading: memberLoading } = useCurrentMember();
  const canInvite =
    !memberLoading &&
    (currentMember?.isOwner || currentMember?.permissions.includes("MEMBER_INVITE"));

  const members: TeamMember[] = useMemo(
    () =>
      membersData?.data.map((m) => ({
        id: m.id,
        name: m.username || m.email.split("@")[0],
        email: m.email,
        image: m.image,
        isOwner: m.isOwner,
        isSelf: m.email === currentUserEmail,
        status: "active" as MemberStatus,
        permissions: m.permissions,
      })) ?? [],
    [membersData, currentUserEmail],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q),
    );
  }, [members, search]);

  const ownerCount = members.filter((m) => m.isOwner).length;
  const totalPermissions = members.reduce(
    (s, m) => s + m.permissions.length,
    0,
  );
  const avgPermissions =
    members.length > 0 ? Math.round(totalPermissions / members.length) : 0;

  return (
    <>
      <div className="p-4 sm:p-6 flex flex-col gap-6">
        {/* Page header */}
        <motion.div
          variants={fadeSlideDown}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex items-center justify-between"
        >
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            {members.length} member{members.length !== 1 ? "s" : ""} in{" "}
            <span style={{ color: "#374151", fontWeight: 600 }}>
              {workspace?.name ?? "your workspace"}
            </span>
          </p>

          {canInvite && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setInviteOpen(true)}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shrink-0 self-start sm:self-auto"
              style={{
                backgroundColor: "#1A7A3C",
                boxShadow: "0 2px 8px rgba(46,158,82,0.30)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#155c2d";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1A7A3C";
              }}
            >
              <Plus size={15} strokeWidth={2.5} />
              Invite member
            </motion.button>
          )}
        </motion.div>

        {/* Summary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryCard
            icon={Users}
            label="Members"
            value={members.length}
            sub="in workspace"
            index={0}
            isLoading={membersLoading}
          />
          <SummaryCard
            icon={UserCheck}
            label="Owners"
            value={ownerCount}
            sub="workspace admins"
            index={1}
            isLoading={membersLoading}
          />
          <SummaryCard
            icon={Shield}
            label="Avg. permissions"
            value={avgPermissions}
            sub="per member"
            index={2}
            isLoading={membersLoading}
          />
        </div>

        {/* Search */}
        <motion.div
          variants={fadeSlideUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.4, delay: 0.24, ease: "easeOut" }}
        >
          <div className="relative sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "#9ca3af" }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members…"
              className="w-full rounded-full py-2.5 pl-9 pr-4 text-sm outline-none border transition-all duration-150"
              style={{
                backgroundColor: "#f9fafb",
                borderColor: search ? "#2E9E52" : "#e5e7eb",
                boxShadow: search ? "0 0 0 3px rgba(46,158,82,0.1)" : "none",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2E9E52";
                e.currentTarget.style.boxShadow =
                  "0 0 0 3px rgba(46,158,82,0.1)";
              }}
              onBlur={(e) => {
                if (!search) {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            />
          </div>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((member, i) => (
              <MemberCard key={member.id} member={member} index={i} allGroups={allGroups} />
            ))}
          </AnimatePresence>

          {membersLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <MemberCardSkeleton key={i} />
            ))}

          {!membersLoading && membersError && (
            <ErrorState
              error={membersErrorObj}
              fallbackMessage="Could not load members. Please refresh and try again."
              className="col-span-full"
            />
          )}

          {!membersLoading && !membersError && filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full flex flex-col items-center justify-center py-20"
            >
              <div
                className="flex items-center justify-center rounded-full mb-4"
                style={{ width: 56, height: 56, backgroundColor: "#f3f4f6" }}
              >
                <Users size={24} style={{ color: "#9ca3af" }} />
              </div>
              <p className="font-semibold" style={{ color: "#374151" }}>
                No members found
              </p>
              <p className="text-sm mt-1" style={{ color: "#9ca3af" }}>
                Try a different search term.
              </p>
            </motion.div>
          )}
        </div>
      </div>

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} allGroups={allGroups} />
    </>
  );
}

function MemberCardSkeleton() {
  return (
    <div
      className="bg-white rounded-2xl p-5 flex flex-col gap-4"
      style={{ border: "1px solid #f0f0f0" }}
    >
      {/* Header row */}
      <div className="flex items-start gap-3">
        <div className="rounded-full animate-pulse bg-gray-100 shrink-0" style={{ width: 44, height: 44 }} />
        <div className="flex flex-col gap-2 flex-1">
          <div className="rounded animate-pulse bg-gray-100" style={{ width: 120, height: 14 }} />
          <div className="rounded animate-pulse bg-gray-100" style={{ width: 160, height: 11 }} />
        </div>
        <div className="rounded animate-pulse bg-gray-100" style={{ width: 24, height: 24 }} />
      </div>
      {/* Permission chips area */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="rounded animate-pulse bg-gray-100" style={{ width: 72, height: 11 }} />
          <div className="rounded animate-pulse bg-gray-100" style={{ width: 56, height: 11 }} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-full animate-pulse bg-gray-100" style={{ width: [64, 80, 56][i], height: 22 }} />
          ))}
        </div>
      </div>
    </div>
  )
}

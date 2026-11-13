"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MoreHorizontal, Mail } from "lucide-react";
import { toast } from "sonner";
import { initials } from "@/lib/utils";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useRemoveMember, useCurrentMember } from "@/lib/hooks/useTeams";
import { EditPermissionsModal } from "./EditPermissionsModal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogCloseButton,
} from "@/components/ui/dialog";
import {
  TeamMember,
  PermissionGroup,
  avatarPalette,
  groupsForMember,
} from "./types";

const memberCardVariants = {
  hidden: { opacity: 0, y: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" },
  visible: { opacity: 1, y: 0, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" },
  hover: {
    y: -5,
    boxShadow: "0 12px 32px rgba(0,0,0,0.10)",
    transition: { type: "spring" as const, stiffness: 350, damping: 28 },
  },
};

const dropdownVariant = {
  hidden: { opacity: 0, scale: 0.92, y: -6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.15, ease: "easeOut" as const },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    y: -6,
    transition: { duration: 0.1, ease: "easeIn" as const },
  },
};

function PermissionGroupChip({ group }: { group: PermissionGroup }) {
  const Icon = group.icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-medium"
      style={{ backgroundColor: group.bg, color: group.color }}
    >
      <Icon size={10} />
      {group.label}
    </span>
  );
}

export function MemberCard({
  member,
  index,
  allGroups,
}: {
  member: TeamMember;
  index: number;
  allGroups: PermissionGroup[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [cancelInviteOpen, setCancelInviteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const workspace = useWorkspaceStore((state) => state.workspace);
  const { mutate: removeMember, isPending: removing } = useRemoveMember(workspace?.id ?? "");
  const { member: self, isLoading: selfLoading } = useCurrentMember();
  const selfIsPrivileged = !selfLoading && (!self || self.isOwner);
  const canAssignPermissions = selfIsPrivileged || (!selfLoading && !!self?.permissions.includes("MEMBER_ASSIGN_PERMISSIONS"));
  const canRemove = selfIsPrivileged || (!selfLoading && !!self?.permissions.includes("MEMBER_REMOVE"));
  const nameParts = member.name.split(" ");
  const abbr = initials(nameParts[0], nameParts[nameParts.length - 1]);
  const colorSet = avatarPalette[index % avatarPalette.length];
  const isDeactivated = member.status === "deactivated";
  const isPending = member.status === "pending";
  const activeGroups = groupsForMember(allGroups, member.permissions);
  const totalPerms = member.permissions.length;

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const menuItems = [
    canAssignPermissions && {
      id: "edit",
      label: "Edit permissions",
      danger: false,
      disabled: false,
      onClick: () => { setEditOpen(true); setMenuOpen(false); },
    },
    canRemove && !isPending && {
      id: "deactivate",
      label: isDeactivated ? "Reactivate" : "Deactivate",
      danger: !isDeactivated,
      disabled: false,
      onClick: () => { toast.info("Not available yet."); setMenuOpen(false); },
    },
    canRemove && {
      id: "remove",
      label: removing ? (isPending ? "Cancelling…" : "Removing…") : isPending ? "Cancel invite" : "Remove member",
      danger: true,
      disabled: removing,
      onClick: () => {
        if (removing) return;
        setMenuOpen(false);
        if (isPending) {
          setCancelInviteOpen(true);
          return;
        }
        removeMember(member.id, {
          onSuccess: () => toast.success("Member removed."),
        });
      },
    },
  ].filter(Boolean) as { id: string; label: string; danger: boolean; disabled: boolean; onClick: () => void }[];

  function handleCancelInvite() {
    if (removing) return;
    removeMember(member.id, {
      onSuccess: () => {
        setCancelInviteOpen(false);
        toast.success("Invitation canceled.");
      },
    });
  }

  return (
    <>
    <motion.div
      variants={memberCardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className="bg-white rounded-2xl p-5 relative flex flex-col"
      style={{ border: "1px solid var(--color-border-card)", opacity: isDeactivated || isPending ? 0.72 : 1 }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <motion.div
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          className="flex items-center justify-center rounded-full font-bold shrink-0 select-none"
          style={{
            width: 44,
            height: 44,
            backgroundColor: colorSet.bg,
            color: colorSet.text,
            fontSize: 'var(--font-size-md)',
            letterSpacing: "0.02em",
          }}
        >
          {abbr}
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p
              className="font-bold leading-snug truncate"
              style={{ fontSize: 'var(--font-size-md)', color: "var(--color-heading)" }}
            >
              {member.isSelf ? "You" : member.name}
            </p>
            {member.isOwner && (
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-sm font-semibold leading-none"
                style={{ backgroundColor: "#eef2ff", color: "#4f46e5" }}
              >
                Owner
              </span>
            )}
            {isPending && (
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-sm font-semibold leading-none"
                style={{ backgroundColor: "#fffbeb", color: "#b45309" }}
              >
                Pending
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <Mail size={11} className="shrink-0" style={{ color: "var(--color-subtle)" }} />
            <p className="text-sm truncate" style={{ color: "var(--color-subtle)" }}>
              {member.email}
            </p>
          </div>
        </div>

        {/* 3-dot menu — hidden for owners and when current user has no permissions */}
        {!member.isOwner && menuItems.length > 0 && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              aria-label="Member actions"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center justify-center rounded-lg p-1.5 transition-colors duration-150 text-subtle hover:bg-surface-hover hover:text-body"
            >
              <MoreHorizontal size={15} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  variants={dropdownVariant}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute right-0 top-full mt-1.5 z-20 rounded-xl overflow-hidden py-1"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border-card)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    minWidth: 172,
                  }}
                >
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={item.onClick}
                      disabled={item.disabled}
                      className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors duration-100 ${
                        item.disabled
                          ? "text-subtle cursor-not-allowed"
                          : item.danger
                            ? "text-destructive hover:bg-destructive-muted cursor-pointer"
                            : "text-body hover:bg-muted cursor-pointer"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Permission groups */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-sm font-semibold uppercase tracking-wide"
            style={{ color: "var(--color-subtle)" }}
          >
            Permissions
          </span>
          <span className="text-sm font-medium" style={{ color: "var(--color-muted)" }}>
            {totalPerms} granted
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeGroups
            .slice(0, expanded ? activeGroups.length : 4)
            .map((g) => (
              <PermissionGroupChip key={g.key} group={g} />
            ))}
          {!expanded && activeGroups.length > 4 && (
            <button
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-sm font-medium transition-colors duration-150 bg-surface-hover text-muted-foreground hover:bg-border"
            >
              +{activeGroups.length - 4} more
            </button>
          )}
          {expanded && activeGroups.length > 4 && (
            <button
              onClick={() => setExpanded(false)}
              className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-sm font-medium transition-colors duration-150 bg-surface-hover text-muted-foreground hover:bg-border"
            >
              Show less
            </button>
          )}
        </div>

        {isDeactivated && (
          <p className="text-sm font-medium mt-2" style={{ color: "var(--color-subtle)" }}>
            Deactivated
          </p>
        )}
        {isPending && (
          <p className="text-sm font-medium mt-2" style={{ color: "var(--color-subtle)" }}>
            Invite sent — waiting for them to accept
          </p>
        )}
      </div>
    </motion.div>

    <EditPermissionsModal member={member} allGroups={allGroups} open={editOpen} onClose={() => setEditOpen(false)} />
    <Dialog
      open={cancelInviteOpen}
      onOpenChange={(open) => !removing && setCancelInviteOpen(open)}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div>
            <DialogTitle>Cancel invitation?</DialogTitle>
            <DialogDescription>
              The invite link sent to {member.email} will no longer be valid.
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setCancelInviteOpen(false)}
            disabled={removing}
          >
            Keep invite
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleCancelInvite}
            disabled={removing}
          >
            {removing ? "Canceling…" : "Revoke invitation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

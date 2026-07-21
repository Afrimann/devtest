"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { ApiPermission } from "@/lib/types/team.types";
import { HttpError } from "@/lib/types/api.types";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useInviteMember } from "@/lib/hooks/useTeams";
import { buildPresets, type PermissionGroup } from "./types";
import { PermissionPicker } from "./PermissionPicker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from "@/components/ui/dialog";

export function InviteModal({
  open,
  onClose,
  allGroups,
}: {
  open: boolean;
  onClose: () => void;
  allGroups: PermissionGroup[];
}) {
  const presets = useMemo(() => buildPresets(allGroups), [allGroups]);
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<Set<ApiPermission>>(
    () => new Set(presets[0]?.permissions ?? []),
  );
  const [activePreset, setActivePreset] = useState<string>("Viewer");

  const workspace = useWorkspaceStore((state) => state.workspace);
  const { mutate: invite, isPending } = useInviteMember(workspace?.id ?? "");

  function togglePerm(id: ApiPermission) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setActivePreset("Custom");
  }

  function toggleAll(ids: ApiPermission[], checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
    setActivePreset("Custom");
  }

  function applyPreset(preset: { label: string; permissions: ApiPermission[] }) {
    setSelected(new Set(preset.permissions));
    setActivePreset(preset.label);
  }

  function handleInvite() {
    if (!canSend) return;
    invite(
      { email, permissions: [...selected] },
      {
        onSuccess: () => {
          toast.success("Invite link sent successfully.");
          onClose();
        },
        onError: (error) => toast.error(error instanceof HttpError ? error.message : "Failed to send invite."),
      },
    );
  }

  const count = selected.size;
  const canSend = !!email && count > 0 && !isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-130 max-h-[90svh]"
        style={{ boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
      >
        {/* Header */}
        <DialogHeader>
          <div>
            <DialogTitle>Invite a member</DialogTitle>
            <DialogDescription>
              Choose exactly what this member can do.
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Email */}
          <div className="px-6 pb-4">
            <label
              className="block text-xs font-semibold mb-1.5 uppercase tracking-wide"
              style={{ color: "#6b7280" }}
            >
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
              autoFocus
              className="w-full rounded-xl px-4 py-3 text-sm outline-none border transition-all duration-150"
              style={{
                borderColor: email ? "#1A7A3C" : "#e5e7eb",
                boxShadow: email ? "0 0 0 3px rgba(46,158,82,0.1)" : "none",
                backgroundColor: "#f9fafb",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#1A7A3C";
                e.currentTarget.style.boxShadow =
                  "0 0 0 3px rgba(46,158,82,0.1)";
              }}
              onBlur={(e) => {
                if (!email) {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            />
          </div>

          {/* Quick presets */}
          <div className="px-6 pb-3">
            <p
              className="text-xs font-semibold uppercase tracking-wide mb-2"
              style={{ color: "#6b7280" }}
            >
              Quick presets
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {presets.map((p) => {
                const active = activePreset === p.label;
                return (
                  <motion.button
                    key={p.label}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => applyPreset(p)}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all duration-150"
                    style={
                      active
                        ? {
                            backgroundColor: "#1A7A3C",
                            color: "#ffffff",
                            borderColor: "#2E9E52",
                          }
                        : {
                            backgroundColor: "#ffffff",
                            color: "#374151",
                            borderColor: "#e5e7eb",
                          }
                    }
                  >
                    {p.label}
                  </motion.button>
                );
              })}
              {activePreset === "Custom" && (
                <span
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold border"
                  style={{
                    backgroundColor: "#f3f4f6",
                    color: "#6b7280",
                    borderColor: "#e5e7eb",
                  }}
                >
                  Custom
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="mx-6 mb-1" style={{ height: 1, backgroundColor: "#f3f4f6" }} />

          {/* Permissions */}
          <div className="px-6 py-2 pb-4">
            <PermissionPicker
              groups={allGroups}
              selected={selected}
              onTogglePerm={togglePerm}
              onToggleAll={toggleAll}
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter>
          <p className="flex-1 text-xs" style={{ color: "#9ca3af" }}>
            <span className="font-semibold" style={{ color: "#374151" }}>
              {count}
            </span>{" "}
            permission{count !== 1 ? "s" : ""} selected
          </p>
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors duration-150 text-[#374151] border-[#e5e7eb] bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleInvite}
            disabled={!canSend}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ${
              canSend
                ? "bg-[#1A7A3C] hover:bg-[#155c2d] cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {isPending ? "Sending…" : "Send invite"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

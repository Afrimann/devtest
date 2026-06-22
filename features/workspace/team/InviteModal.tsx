"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import type { ApiPermission } from "@/lib/types/team.types";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useInviteMember } from "@/lib/hooks/useTeams";
import { PRESETS } from "./types";
import { PermissionPicker } from "./PermissionPicker";

export function InviteModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<Set<ApiPermission>>(
    new Set(PRESETS[0].permissions),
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

  function applyPreset(preset: {
    label: string;
    permissions: ApiPermission[];
  }) {
    setSelected(new Set(preset.permissions));
    setActivePreset(preset.label);
  }

  function InviteMember() {
    if (!canSend) return;
    invite(
      { email, permissions: [...selected] },
      {
        onSuccess: () => {
          toast.success("Invite link sent successfully.");
          onClose;
        },
        onError: () => toast.error("Failed to send invite."),
      },
    );
  }

  const count = selected.size;
  const canSend = !!email && count > 0 && !isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: "rgba(0,0,0,0.45)",
        backdropFilter: "blur(4px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="bg-white rounded-2xl w-full flex flex-col"
        style={{
          maxWidth: 520,
          maxHeight: "90vh",
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 shrink-0">
          <div>
            <h2 className="font-bold text-lg" style={{ color: "#111827" }}>
              Invite a member
            </h2>
            <p className="text-sm mt-0.5" style={{ color: "#6b7280" }}>
              Choose exactly what this member can do.
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-lg p-1.5 transition-colors duration-150 shrink-0 text-[#9ca3af] hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        </div>

        {/* Email */}
        <div className="px-6 pb-4 shrink-0">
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
              borderColor: email ? "#2E9E52" : "#e5e7eb",
              boxShadow: email ? "0 0 0 3px rgba(46,158,82,0.1)" : "none",
              backgroundColor: "#f9fafb",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#2E9E52";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(46,158,82,0.1)";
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
        <div className="px-6 pb-3 shrink-0">
          <p
            className="text-xs font-semibold uppercase tracking-wide mb-2"
            style={{ color: "#6b7280" }}
          >
            Quick presets
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {PRESETS.map((p) => {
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
                          backgroundColor: "#2E9E52",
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
        <div
          className="mx-6 shrink-0"
          style={{ height: 1, backgroundColor: "#f3f4f6" }}
        />

        {/* Scrollable permissions list */}
        <div className="flex-1 overflow-y-auto px-6 py-2 min-h-0">
          <PermissionPicker
            selected={selected}
            onTogglePerm={togglePerm}
            onToggleAll={toggleAll}
          />
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 shrink-0 border-t"
          style={{ borderColor: "#f3f4f6" }}
        >
          <div className="flex items-center gap-3">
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
              onClick={InviteMember}
              disabled={!canSend}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ${
                canSend
                  ? "bg-[#2E9E52] hover:bg-[#268a47] cursor-pointer"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {isPending ? "Sending…" : "Send invite"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

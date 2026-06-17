"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Mail } from "lucide-react";
import { toast } from "sonner";
import type { ApiPermission } from "@/lib/types/team.types";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useUpdatePermissions } from "@/lib/hooks/useTeams";
import type { TeamMember } from "./types";
import { PermissionPicker } from "./PermissionPicker";

export function EditPermissionsModal({
  member,
  onClose,
}: {
  member: TeamMember;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<Set<ApiPermission>>(
    new Set(member.permissions),
  );

  const workspace = useWorkspaceStore((state) => state.workspace);
  const { mutate: updatePerms, isPending } = useUpdatePermissions(workspace?.id ?? "");

  function togglePerm(id: ApiPermission) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll(ids: ApiPermission[], checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  const count = selected.size;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="bg-white rounded-2xl w-full flex flex-col"
        style={{ maxWidth: 520, maxHeight: "90vh", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 shrink-0">
          <div>
            <h2 className="font-bold text-lg" style={{ color: "#111827" }}>
              Edit permissions
            </h2>
            <div className="flex items-center gap-1 mt-1">
              <Mail size={11} style={{ color: "#9ca3af" }} />
              <p className="text-sm" style={{ color: "#6b7280" }}>{member.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-lg p-1.5 transition-colors duration-150 shrink-0 text-[#9ca3af] hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        </div>

        {/* Divider */}
        <div className="mx-6 shrink-0" style={{ height: 1, backgroundColor: "#f3f4f6" }} />

        {/* Scrollable permissions list */}
        <div className="flex-1 overflow-y-auto px-6 py-2 min-h-0">
          <PermissionPicker
            selected={selected}
            onTogglePerm={togglePerm}
            onToggleAll={toggleAll}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 shrink-0 border-t" style={{ borderColor: "#f3f4f6" }}>
          <div className="flex items-center gap-3">
            <p className="flex-1 text-xs" style={{ color: "#9ca3af" }}>
              <span className="font-semibold" style={{ color: "#374151" }}>{count}</span>{" "}
              permission{count !== 1 ? "s" : ""} selected
            </p>
            <button
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors duration-150 text-[#374151] border-[#e5e7eb] bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                updatePerms(
                  { userId: member.id, permissions: [...selected] },
                  { onSuccess: onClose, onError: () => toast.error("Failed to update permissions.") },
                );
              }}
              disabled={isPending}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ${
                isPending
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#2E9E52] hover:bg-[#268a47] cursor-pointer"
              }`}
            >
              {isPending ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

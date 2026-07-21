"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import type { ApiPermission } from "@/lib/types/team.types";
import { HttpError } from "@/lib/types/api.types";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useUpdatePermissions } from "@/lib/hooks/useTeams";
import type { TeamMember, PermissionGroup } from "./types";
import { PermissionPicker } from "./PermissionPicker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogCloseButton,
} from "@/components/ui/dialog";

export function EditPermissionsModal({
  member,
  allGroups,
  open,
  onClose,
}: {
  member: TeamMember;
  allGroups: PermissionGroup[];
  open: boolean;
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
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-130 max-h-[90svh]"
        style={{ boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
      >
        {/* Header */}
        <DialogHeader>
          <div>
            <DialogTitle>Edit permissions</DialogTitle>
            <div className="flex items-center gap-1 mt-0.5">
              <Mail size={11} className="text-subtle" />
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        {/* Scrollable permissions */}
        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-2 pb-4">
          <PermissionPicker
            groups={allGroups}
            selected={selected}
            onTogglePerm={togglePerm}
            onToggleAll={toggleAll}
          />
        </div>

        {/* Footer */}
        <DialogFooter>
          <p className="flex-1 text-xs text-subtle">
            <span className="font-semibold text-body">{count}</span>{" "}
            permission{count !== 1 ? "s" : ""} selected
          </p>
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            onClick={() =>
              updatePerms(
                { userId: member.id, permissions: [...selected] },
                { onSuccess: onClose, onError: (error: unknown) => toast.error(error instanceof HttpError ? error.message : "Failed to update permissions.") },
              )
            }
            disabled={isPending}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ${
              isPending
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-primary hover:bg-primary-dark cursor-pointer"
            }`}
          >
            {isPending ? "Saving…" : "Save changes"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

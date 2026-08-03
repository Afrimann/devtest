"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiPermission } from "@/lib/types/team.types";
import type { PermissionDef, PermissionGroup } from "./types";

function PermissionRow({
  perm,
  checked,
  onToggle,
}: {
  perm: PermissionDef;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-start gap-3 py-2.5 cursor-pointer">
      <div className="mt-0.5 shrink-0">
        <motion.div
          animate={
            checked
              ? { backgroundColor: "#1A7A3C", borderColor: "#1A7A3C" }
              : { backgroundColor: "#ffffff", borderColor: "#d1d5db" }
          }
          transition={{ duration: 0.15 }}
          className="w-4 h-4 rounded flex items-center justify-center border"
          style={{ flexShrink: 0 }}
          onClick={onToggle}
        >
          <AnimatePresence>
            {checked && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.1 }}
              >
                <Check size={10} color="#ffffff" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      <div className="flex-1 min-w-0" onClick={onToggle}>
        <p className="text-sm font-semibold leading-snug" style={{ color: "#111827" }}>
          {perm.label}
        </p>
        <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "#9ca3af" }}>
          {perm.description}
        </p>
      </div>
    </label>
  );
}

function PermissionGroupSection({
  group,
  selected,
  onTogglePerm,
  onToggleAll,
}: {
  group: PermissionGroup;
  selected: Set<ApiPermission>;
  onTogglePerm: (id: ApiPermission) => void;
  onToggleAll: (ids: ApiPermission[], checked: boolean) => void;
}) {
  const Icon = group.icon;
  const groupIds = group.permissions.map((p) => p.id);
  const allChecked = groupIds.every((id) => selected.has(id));
  const someChecked = groupIds.some((id) => selected.has(id));
  const [open, setOpen] = useState(true);

  return (
    <div className="border-b last:border-b-0" style={{ borderColor: "#f3f4f6" }}>
      <div
        className="flex items-center gap-2.5 py-3 cursor-pointer select-none"
        onClick={() => setOpen((v) => !v)}
      >
        <div
          className="flex items-center justify-center rounded-lg shrink-0"
          style={{ width: 28, height: 28, backgroundColor: group.bg }}
        >
          <Icon size={14} color={group.color} />
        </div>
        <span className="flex-1 text-sm font-bold" style={{ color: "#111827" }}>
          {group.label}
        </span>

        <motion.div
          animate={
            allChecked
              ? { backgroundColor: "#1A7A3C", borderColor: "#1A7A3C" }
              : someChecked
                ? { backgroundColor: "#d1fae5", borderColor: "#1A7A3C" }
                : { backgroundColor: "#ffffff", borderColor: "#d1d5db" }
          }
          transition={{ duration: 0.15 }}
          className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            onToggleAll(groupIds, !allChecked);
          }}
        >
          {allChecked && <Check size={10} color="#ffffff" strokeWidth={3} />}
          {someChecked && !allChecked && (
            <div className="w-1.5 h-1.5 rounded-sm" style={{ backgroundColor: "#1A7A3C" }} />
          )}
        </motion.div>

        <motion.div animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={14} style={{ color: "#9ca3af" }} />
        </motion.div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" as const }}
            className="overflow-hidden pl-9"
          >
            {group.permissions.map((perm) => (
              <PermissionRow
                key={perm.id}
                perm={perm}
                checked={selected.has(perm.id)}
                onToggle={() => onTogglePerm(perm.id)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PermissionPicker({
  groups,
  selected,
  onTogglePerm,
  onToggleAll,
}: {
  groups: PermissionGroup[];
  selected: Set<ApiPermission>;
  onTogglePerm: (id: ApiPermission) => void;
  onToggleAll: (ids: ApiPermission[], checked: boolean) => void;
}) {
  if (groups.length === 0) {
    // Skeleton mirroring the group rows: icon square + label bar + toggle box.
    return (
      <div className="flex flex-col">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2.5 py-3 border-b last:border-b-0 border-border-subtle">
            <Skeleton className="h-7 w-7 rounded-lg shrink-0" />
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="ml-auto h-4 w-4 rounded shrink-0" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      {groups.map((group) => (
        <PermissionGroupSection
          key={group.key}
          group={group}
          selected={selected}
          onTogglePerm={onTogglePerm}
          onToggleAll={onToggleAll}
        />
      ))}
    </>
  );
}

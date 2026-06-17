"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  MoreHorizontal,
  Mail,
  Users,
  TrendingUp,
  UserMinus,
  X,
  Check,
  GitBranch,
  Calendar,
  Heart,
  BarChart2,
  QrCode,
  UserCheck,
  CreditCard,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { initials } from "@/lib/utils";
import { toast } from "sonner";

// ─── Permission system (PBAC) ─────────────────────────────────────────────────

type Permission =
  | "contacts:view"
  | "contacts:create"
  | "contacts:edit"
  | "contacts:delete"
  | "contacts:export"
  | "pipeline:view"
  | "pipeline:manage"
  | "events:view"
  | "events:manage"
  | "prayer:view"
  | "prayer:manage"
  | "analytics:view"
  | "analytics:export"
  | "qr:view"
  | "qr:manage"
  | "team:view"
  | "team:invite"
  | "team:manage"
  | "billing:view"
  | "billing:manage";

interface PermissionDef {
  id: Permission;
  label: string;
  description: string;
}

interface PermissionGroup {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  permissions: PermissionDef[];
}

const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "contacts",
    label: "Contacts",
    icon: Users,
    color: "#2E9E52",
    bg: "#e8f5ee",
    permissions: [
      {
        id: "contacts:view",
        label: "View contacts",
        description: "See all contacts in the workspace",
      },
      {
        id: "contacts:create",
        label: "Add contacts",
        description: "Create new contacts manually or via QR scan",
      },
      {
        id: "contacts:edit",
        label: "Edit contacts",
        description: "Update contact details, notes and follow-up dates",
      },
      {
        id: "contacts:delete",
        label: "Delete contacts",
        description: "Permanently remove contacts from the workspace",
      },
      {
        id: "contacts:export",
        label: "Export contacts",
        description: "Download the contacts list as CSV",
      },
    ],
  },
  {
    key: "pipeline",
    label: "Pipeline",
    icon: GitBranch,
    color: "#7c3aed",
    bg: "#ede9fe",
    permissions: [
      {
        id: "pipeline:view",
        label: "View pipeline",
        description: "See contacts at each discipleship stage",
      },
      {
        id: "pipeline:manage",
        label: "Manage pipeline",
        description: "Move contacts between stages and edit stage details",
      },
    ],
  },
  {
    key: "events",
    label: "Events",
    icon: Calendar,
    color: "#2563eb",
    bg: "#eff6ff",
    permissions: [
      {
        id: "events:view",
        label: "View events",
        description: "See upcoming and past workspace events",
      },
      {
        id: "events:manage",
        label: "Manage events",
        description: "Create, edit and delete events",
      },
    ],
  },
  {
    key: "prayer",
    label: "Prayer Board",
    icon: Heart,
    color: "#db2777",
    bg: "#fce7f3",
    permissions: [
      {
        id: "prayer:view",
        label: "View prayer requests",
        description: "Read all prayer requests on the board",
      },
      {
        id: "prayer:manage",
        label: "Manage prayer requests",
        description: "Add, respond to and remove prayer requests",
      },
    ],
  },
  {
    key: "analytics",
    label: "Analytics",
    icon: BarChart2,
    color: "#d97706",
    bg: "#fffbeb",
    permissions: [
      {
        id: "analytics:view",
        label: "View analytics",
        description: "Access charts, pipeline reports and QR scan data",
      },
      {
        id: "analytics:export",
        label: "Export reports",
        description: "Download analytics as PDF or CSV",
      },
    ],
  },
  {
    key: "qr",
    label: "QR Codes",
    icon: QrCode,
    color: "#0e7490",
    bg: "#ecfeff",
    permissions: [
      {
        id: "qr:view",
        label: "View QR codes",
        description: "See all QR codes and their scan statistics",
      },
      {
        id: "qr:manage",
        label: "Manage QR codes",
        description: "Create, edit and delete QR codes",
      },
    ],
  },
  {
    key: "team",
    label: "Team",
    icon: UserCheck,
    color: "#4f46e5",
    bg: "#eef2ff",
    permissions: [
      {
        id: "team:view",
        label: "View team",
        description: "See all workspace members and their permissions",
      },
      {
        id: "team:invite",
        label: "Invite members",
        description: "Send email invites to new members",
      },
      {
        id: "team:manage",
        label: "Manage permissions",
        description: "Change member permissions and remove members",
      },
    ],
  },
  {
    key: "billing",
    label: "Billing",
    icon: CreditCard,
    color: "#6b7280",
    bg: "#f3f4f6",
    permissions: [
      {
        id: "billing:view",
        label: "View billing",
        description: "See the subscription plan and invoice history",
      },
      {
        id: "billing:manage",
        label: "Manage billing",
        description: "Upgrade plan and update payment methods",
      },
    ],
  },
];

// Quick-select presets (like GitHub access levels)
const PRESETS: { label: string; permissions: Permission[] }[] = [
  {
    label: "Evangelist",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "prayer:view",
      "qr:view",
    ],
  },
  {
    label: "Leader",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "contacts:export",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "events:manage",
      "prayer:view",
      "prayer:manage",
      "analytics:view",
      "qr:view",
      "qr:manage",
      "team:view",
    ],
  },
  {
    label: "Full access",
    permissions: PERMISSION_GROUPS.flatMap((g) =>
      g.permissions.map((p) => p.id),
    ),
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type MemberStatus = "active" | "deactivated";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  status: MemberStatus;
  permissions: Permission[];
  contacts: number;
  conversions: number;
  joinedAt: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Pastor James Otieno",
    email: "james@grace.church",
    status: "active",
    contacts: 142,
    conversions: 18,
    joinedAt: "Jan 2024",
    permissions: PERMISSION_GROUPS.flatMap((g) =>
      g.permissions.map((p) => p.id),
    ),
  },
  {
    id: "2",
    name: "Sister Anna Mwangi",
    email: "anna@grace.church",
    status: "active",
    contacts: 98,
    conversions: 12,
    joinedAt: "Feb 2024",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "contacts:export",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "events:manage",
      "prayer:view",
      "prayer:manage",
      "analytics:view",
      "qr:view",
      "qr:manage",
      "team:view",
    ],
  },
  {
    id: "3",
    name: "Bro. Tunde Adeyemi",
    email: "tunde@grace.church",
    status: "active",
    contacts: 76,
    conversions: 9,
    joinedAt: "Mar 2024",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "prayer:view",
      "qr:view",
    ],
  },
  {
    id: "4",
    name: "Sister Joy Banda",
    email: "joy@grace.church",
    status: "active",
    contacts: 64,
    conversions: 7,
    joinedAt: "Apr 2024",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "prayer:view",
      "qr:view",
    ],
  },
  {
    id: "5",
    name: "Pastor Eli Nkomo",
    email: "eli@grace.church",
    status: "active",
    contacts: 88,
    conversions: 14,
    joinedAt: "Jan 2024",
    permissions: [
      "contacts:view",
      "contacts:create",
      "contacts:edit",
      "contacts:export",
      "pipeline:view",
      "pipeline:manage",
      "events:view",
      "events:manage",
      "prayer:view",
      "prayer:manage",
      "analytics:view",
      "qr:view",
      "team:view",
    ],
  },
  {
    id: "6",
    name: "Brother Michael Dlamini",
    email: "michael@grace.church",
    status: "deactivated",
    contacts: 41,
    conversions: 3,
    joinedAt: "Jun 2024",
    permissions: [
      "contacts:view",
      "contacts:create",
      "pipeline:view",
      "events:view",
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const avatarPalette = [
  { bg: "#e8f5ee", text: "#2E9E52" },
  { bg: "#fffbeb", text: "#b45309" },
  { bg: "#ecfeff", text: "#0e7490" },
  { bg: "#fce7f3", text: "#9d174d" },
  { bg: "#ede9fe", text: "#6d28d9" },
  { bg: "#fff7ed", text: "#c2410c" },
];

function groupsForMember(permissions: Permission[]): PermissionGroup[] {
  const set = new Set(permissions);
  return PERMISSION_GROUPS.filter((g) =>
    g.permissions.some((p) => set.has(p.id)),
  );
}

// ─── Animation variants ───────────────────────────────────────────────────────

const fadeSlideDown = {
  hidden: { opacity: 0, y: -12 },
  visible: { opacity: 1, y: 0 },
};

const fadeSlideUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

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

// ─── PermissionChip ───────────────────────────────────────────────────────────

function PermissionGroupChip({ group }: { group: PermissionGroup }) {
  const Icon = group.icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: group.bg, color: group.color }}
    >
      <Icon size={10} />
      {group.label}
    </span>
  );
}

// ─── MemberCard ───────────────────────────────────────────────────────────────

function MemberCard({ member, index }: { member: TeamMember; index: number }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const nameParts = member.name.split(" ");
  const abbr = initials(nameParts[0], nameParts[nameParts.length - 1]);
  const colorSet = avatarPalette[index % avatarPalette.length];
  const isDeactivated = member.status === "deactivated";
  const activeGroups = groupsForMember(member.permissions);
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
    { label: "Edit permissions", danger: false },
    {
      label: isDeactivated ? "Reactivate" : "Deactivate",
      danger: !isDeactivated,
    },
    { label: "Remove member", danger: true },
  ];

  return (
    <motion.div
      variants={memberCardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className="bg-white rounded-2xl p-5 relative flex flex-col"
      style={{ border: "1px solid #f0f0f0", opacity: isDeactivated ? 0.72 : 1 }}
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
            fontSize: 14,
            letterSpacing: "0.02em",
          }}
        >
          {abbr}
        </motion.div>

        <div className="flex-1 min-w-0">
          <p
            className="font-bold leading-snug truncate"
            style={{ fontSize: 14, color: "#111827" }}
          >
            {member.name}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            <Mail size={11} className="shrink-0" style={{ color: "#9ca3af" }} />
            <p className="text-xs truncate" style={{ color: "#9ca3af" }}>
              {member.email}
            </p>
          </div>
        </div>

        {/* 3-dot menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center justify-center rounded-lg p-1.5 transition-colors duration-150"
            style={{ color: "#9ca3af" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
              e.currentTarget.style.color = "#374151";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#9ca3af";
            }}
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
                  backgroundColor: "#ffffff",
                  border: "1px solid #f0f0f0",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  minWidth: 172,
                }}
              >
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      toast.info("Not available yet.");
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-medium transition-colors duration-100"
                    style={{ color: item.danger ? "#ef4444" : "#374151" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = item.danger
                        ? "#fef2f2"
                        : "#f9fafb";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Permission groups */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: "#9ca3af" }}
          >
            Permissions
          </span>
          <span className="text-xs font-medium" style={{ color: "#6b7280" }}>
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
              className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium transition-colors duration-150"
              style={{ backgroundColor: "#f3f4f6", color: "#6b7280" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#e5e7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }}
            >
              +{activeGroups.length - 4} more
            </button>
          )}
          {expanded && activeGroups.length > 4 && (
            <button
              onClick={() => setExpanded(false)}
              className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium transition-colors duration-150"
              style={{ backgroundColor: "#f3f4f6", color: "#6b7280" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#e5e7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }}
            >
              Show less
            </button>
          )}
        </div>

        {isDeactivated && (
          <p className="text-xs font-medium mt-2" style={{ color: "#9ca3af" }}>
            Deactivated
          </p>
        )}
      </div>

      {/* Divider */}
      <div
        className="mb-4 mt-1"
        style={{ height: 1, backgroundColor: "#f3f4f6" }}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p
            className="font-bold leading-none"
            style={{ fontSize: 24, color: "#111827" }}
          >
            {member.contacts}
          </p>
          <p className="mt-1 text-xs" style={{ color: "#9ca3af" }}>
            Contacts
          </p>
        </div>
        <div>
          <p
            className="font-bold leading-none"
            style={{ fontSize: 24, color: "#2E9E52" }}
          >
            {member.conversions}
          </p>
          <p className="mt-1 text-xs" style={{ color: "#9ca3af" }}>
            Conversions
          </p>
        </div>
      </div>

      {/* Joined */}
      <p className="text-center text-xs" style={{ color: "#9ca3af" }}>
        Joined {member.joinedAt}
      </p>
    </motion.div>
  );
}

// ─── InviteModal (PBAC) ───────────────────────────────────────────────────────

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
    <label className="flex items-start gap-3 py-2.5 cursor-pointer group">
      <div className="mt-0.5 shrink-0">
        <motion.div
          animate={
            checked
              ? { backgroundColor: "#2E9E52", borderColor: "#2E9E52" }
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
        <p
          className="text-sm font-semibold leading-snug"
          style={{ color: "#111827" }}
        >
          {perm.label}
        </p>
        <p
          className="text-xs mt-0.5 leading-relaxed"
          style={{ color: "#9ca3af" }}
        >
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
  selected: Set<Permission>;
  onTogglePerm: (id: Permission) => void;
  onToggleAll: (ids: Permission[], checked: boolean) => void;
}) {
  const Icon = group.icon;
  const groupIds = group.permissions.map((p) => p.id);
  const allChecked = groupIds.every((id) => selected.has(id));
  const someChecked = groupIds.some((id) => selected.has(id));
  const [open, setOpen] = useState(true);

  return (
    <div
      className="border-b last:border-b-0"
      style={{ borderColor: "#f3f4f6" }}
    >
      {/* Group header */}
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

        {/* Group-level toggle */}
        <motion.div
          animate={
            allChecked
              ? { backgroundColor: "#2E9E52", borderColor: "#2E9E52" }
              : someChecked
                ? { backgroundColor: "#d1fae5", borderColor: "#2E9E52" }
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
            <div
              className="w-1.5 h-1.5 rounded-sm"
              style={{ backgroundColor: "#2E9E52" }}
            />
          )}
        </motion.div>

        <motion.div
          animate={{ rotate: open ? 0 : -90 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={14} style={{ color: "#9ca3af" }} />
        </motion.div>
      </div>

      {/* Permission rows */}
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

function InviteModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<Set<Permission>>(
    new Set(PRESETS[0].permissions),
  );
  const [activePreset, setActivePreset] = useState<string>("Evangelist");

  function togglePerm(id: Permission) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setActivePreset("Custom");
  }

  function toggleAll(ids: Permission[], checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
    setActivePreset("Custom");
  }

  function applyPreset(preset: { label: string; permissions: Permission[] }) {
    setSelected(new Set(preset.permissions));
    setActivePreset(preset.label);
  }

  const count = selected.size;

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
        {/* Modal header */}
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
            className="flex items-center justify-center rounded-lg p-1.5 transition-colors duration-150 shrink-0"
            style={{ color: "#9ca3af" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
              e.currentTarget.style.color = "#374151";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#9ca3af";
            }}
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
          {PERMISSION_GROUPS.map((group) => (
            <PermissionGroupSection
              key={group.key}
              group={group}
              selected={selected}
              onTogglePerm={togglePerm}
              onToggleAll={toggleAll}
            />
          ))}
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
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors duration-150"
              style={{
                color: "#374151",
                borderColor: "#e5e7eb",
                backgroundColor: "#ffffff",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#ffffff";
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                toast.info("Invite feature coming soon.");
                onClose();
              }}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150"
              style={{
                backgroundColor: count === 0 ? "#9ca3af" : "#2E9E52",
                cursor: count === 0 ? "not-allowed" : "pointer",
              }}
              disabled={count === 0}
              onMouseEnter={(e) => {
                if (count > 0)
                  e.currentTarget.style.backgroundColor = "#268a47";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  count === 0 ? "#9ca3af" : "#2E9E52";
              }}
            >
              Send invite
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Summary stat card ────────────────────────────────────────────────────────

function SummaryCard({
  icon: Icon,
  label,
  value,
  sub,
  index,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub: string;
  index: number;
}) {
  return (
    <motion.div
      variants={fadeSlideUp}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      className="bg-white rounded-2xl px-5 py-4 flex items-center gap-4"
      style={{ border: "1px solid #f0f0f0" }}
    >
      <div
        className="flex items-center justify-center rounded-xl shrink-0"
        style={{ width: 40, height: 40, backgroundColor: "#e8f5ee" }}
      >
        <Icon size={18} color="#2E9E52" />
      </div>
      <div>
        <p
          className="font-bold text-xl leading-none"
          style={{ color: "#111827" }}
        >
          {value}
        </p>
        <p className="text-xs mt-1" style={{ color: "#9ca3af" }}>
          {label}
        </p>
      </div>
      <p className="ml-auto text-xs font-medium" style={{ color: "#2E9E52" }}>
        {sub}
      </p>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function TeamPage() {
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const workspace = useWorkspaceStore((state) => state.workspace);

  const members = MOCK_MEMBERS;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q),
    );
  }, [members, search]);

  const activeCount = members.filter((m) => m.status === "active").length;
  const totalContacts = members.reduce((s, m) => s + m.contacts, 0);
  const totalConversions = members.reduce((s, m) => s + m.conversions, 0);
  const convRate =
    totalContacts > 0
      ? Math.round((totalConversions / totalContacts) * 100)
      : 0;

  return (
    <>
      <div className="p-4 sm:p-6 flex flex-col gap-6">
        {/* Page header */}
        <motion.div
          variants={fadeSlideDown}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <h1
              className="font-bold"
              style={{ fontSize: 26, color: "#111827" }}
            >
              Team
            </h1>
            <p className="mt-0.5" style={{ fontSize: 14, color: "#6b7280" }}>
              {activeCount} active member{activeCount !== 1 ? "s" : ""} of{" "}
              <span style={{ color: "#374151", fontWeight: 600 }}>
                {workspace?.name ?? "your workspace"}
              </span>
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setInviteOpen(true)}
            className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shrink-0 self-start sm:self-auto"
            style={{
              backgroundColor: "#2E9E52",
              boxShadow: "0 2px 8px rgba(46,158,82,0.30)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#268a47";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#2E9E52";
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            Invite member
          </motion.button>
        </motion.div>

        {/* Summary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryCard
            icon={Users}
            label="Active members"
            value={activeCount}
            sub="in workspace"
            index={0}
          />
          <SummaryCard
            icon={TrendingUp}
            label="Total contacts"
            value={totalContacts}
            sub={`${totalConversions} converted`}
            index={1}
          />
          <SummaryCard
            icon={UserMinus}
            label="Conversion rate"
            value={`${convRate}%`}
            sub="across team"
            index={2}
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
              <MemberCard key={member.id} member={member} index={i} />
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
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

      {/* Invite modal */}
      <AnimatePresence>
        {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

import { Shield, UserCheck, Users, Calendar, Settings, HeartHandshake, ClipboardCheck, type LucideIcon } from "lucide-react";
import { ApiPermission } from "@/lib/types/team.types";

export interface PermissionDef {
  id: ApiPermission;
  label: string;
  description: string;
}

export interface PermissionGroup {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  permissions: PermissionDef[];
}

// Cosmetic presentation only — every permission the server returns is grouped
// and shown, even ones without an entry here. Add richer copy above as new
// permissions ship instead of gating what's visible on this list.
const CATEGORY_META: Record<string, { label: string; icon: LucideIcon; color: string; bg: string }> = {
  WORKSPACE: { label: "Workspace", icon: Shield, color: "#4f46e5", bg: "#eef2ff" },
  MEMBER: { label: "Members", icon: UserCheck, color: "#2563eb", bg: "#eff6ff" },
  CONTACT: { label: "Contacts", icon: Users, color: "#2E9E52", bg: "#e8f5ee" },
  CARE: { label: "Care Cadences", icon: HeartHandshake, color: "#0f766e", bg: "#f0fdfa" },
  EVENT: { label: "Events", icon: Calendar, color: "#b45309", bg: "#fffbeb" },
  TASK: { label: "Tasks", icon: ClipboardCheck, color: "#0369a1", bg: "#f0f9ff" },
};

const CATEGORY_ORDER = ["WORKSPACE", "MEMBER", "CONTACT", "CARE", "EVENT", "TASK"];

const PERMISSION_COPY: Record<string, { label: string; description: string }> = {
  WORKSPACE_READ: { label: "View workspace", description: "See workspace details and settings" },
  WORKSPACE_UPDATE: { label: "Edit workspace", description: "Update workspace name, logo and settings" },
  WORKSPACE_DELETE: { label: "Delete workspace", description: "Permanently delete the workspace and all its data" },
  MEMBER_READ: { label: "View members", description: "See all team members and their roles" },
  MEMBER_INVITE: { label: "Invite members", description: "Send email invites to new team members" },
  MEMBER_REMOVE: { label: "Remove members", description: "Remove members from the workspace" },
  MEMBER_ASSIGN_PERMISSIONS: { label: "Assign permissions", description: "Change what each member is allowed to do" },
  CONTACT_READ: { label: "View contacts", description: "See all contacts in the workspace" },
  CONTACT_CREATE: { label: "Add contacts", description: "Create new contacts manually or via QR scan" },
  CONTACT_UPDATE: { label: "Edit contacts", description: "Update contact details, notes and follow-up dates" },
  CONTACT_DELETE: { label: "Delete contacts", description: "Permanently remove contacts from the workspace" },
  CONTACT_STATUS_OVERRIDE: { label: "Override contact status", description: "Change a contact's stage outside the normal flow" },
  CARE_CADENCE_READ: { label: "View care cadences", description: "See follow-up cadence rules for the workspace" },
  CARE_CADENCE_MANAGE: { label: "Manage care cadences", description: "Edit cadence rules and reset defaults" },
  EVENT_READ: { label: "View events", description: "See all events in the workspace" },
  EVENT_CREATE: { label: "Create events", description: "Add new events to the workspace" },
  EVENT_UPDATE: { label: "Edit events", description: "Update event details and scheduling" },
  EVENT_DELETE: { label: "Delete events", description: "Permanently remove events from the workspace" },
  EVENT_OVERRIDE: { label: "Override events", description: "Change event details outside the normal flow" },
  TASK_READ: { label: "View tasks", description: "See follow-up tasks in the workspace" },
  TASK_CREATE: { label: "Create tasks", description: "Add new call, visit, message, and prayer tasks" },
  TASK_UPDATE: { label: "Edit tasks", description: "Update task details, assignees, and status" },
  TASK_DELETE: { label: "Delete tasks", description: "Permanently remove tasks" },
};

function titleCaseWord(word: string): string {
  return word.charAt(0) + word.slice(1).toLowerCase();
}

function fallbackLabel(id: string, category: string): string {
  const rest = id.slice(category.length + 1);
  return rest.split("_").map(titleCaseWord).join(" ") || id;
}

/**
 * Builds the permission groups shown across the UI directly from whatever the
 * server returns — PBAC is still evolving, so this must never hardcode which
 * permissions exist. Grouping is derived from the first word of each
 * permission id (e.g. "EVENT_CREATE" -> "EVENT"), matching the categories the
 * UI already showed for workspace/member/contact permissions.
 */
export function buildPermissionGroups(permissions: ApiPermission[]): PermissionGroup[] {
  const groups = new Map<string, PermissionGroup>();

  for (const id of permissions) {
    const category = id.split("_")[0];
    if (!groups.has(category)) {
      const meta = CATEGORY_META[category];
      groups.set(category, {
        key: category.toLowerCase(),
        label: meta?.label ?? titleCaseWord(category),
        icon: meta?.icon ?? Settings,
        color: meta?.color ?? "#6b7280",
        bg: meta?.bg ?? "#f3f4f6",
        permissions: [],
      });
    }
    const copy = PERMISSION_COPY[id];
    groups.get(category)!.permissions.push({
      id,
      label: copy?.label ?? fallbackLabel(id, category),
      description: copy?.description ?? `Grants the ${id} permission`,
    });
  }

  return [...groups.values()].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.key.toUpperCase());
    const bi = CATEGORY_ORDER.indexOf(b.key.toUpperCase());
    if (ai === -1 && bi === -1) return a.label.localeCompare(b.label);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export function buildPresets(
  allGroups: PermissionGroup[],
): { label: string; permissions: ApiPermission[] }[] {
  const allIds = allGroups.flatMap((g) => g.permissions.map((p) => p.id));
  const idSet = new Set(allIds);
  const contributorDefaults: ApiPermission[] = [
    "WORKSPACE_READ",
    "MEMBER_READ",
    "MEMBER_INVITE",
    "CONTACT_READ",
    "CONTACT_CREATE",
    "CONTACT_UPDATE",
    "CARE_CADENCE_READ",
    "TASK_READ",
    "TASK_CREATE",
    "TASK_UPDATE",
  ];

  return [
    { label: "Viewer", permissions: allIds.filter((id) => id.endsWith("_READ")) },
    { label: "Contributor", permissions: contributorDefaults.filter((id) => idSet.has(id)) },
    { label: "Full access", permissions: allIds },
  ];
}

export type MemberStatus = "active" | "deactivated" | "pending";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isOwner: boolean;
  isSelf: boolean;
  status: MemberStatus;
  permissions: ApiPermission[];
}

export const avatarPalette = [
  { bg: "#e8f5ee", text: "#2E9E52" },
  { bg: "#fffbeb", text: "#b45309" },
  { bg: "#ecfeff", text: "#0e7490" },
  { bg: "#fce7f3", text: "#9d174d" },
  { bg: "#ede9fe", text: "#6d28d9" },
  { bg: "#fff7ed", text: "#c2410c" },
];

export function groupsForMember(
  allGroups: PermissionGroup[],
  permissions: ApiPermission[],
): PermissionGroup[] {
  const set = new Set(permissions);
  return allGroups.filter((g) => g.permissions.some((p) => set.has(p.id)));
}

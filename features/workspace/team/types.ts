import { Shield, UserCheck, Users, type LucideIcon } from "lucide-react";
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

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "workspace",
    label: "Workspace",
    icon: Shield,
    color: "#4f46e5",
    bg: "#eef2ff",
    permissions: [
      {
        id: "WORKSPACE_READ",
        label: "View workspace",
        description: "See workspace details and settings",
      },
      {
        id: "WORKSPACE_UPDATE",
        label: "Edit workspace",
        description: "Update workspace name, logo and settings",
      },
      {
        id: "WORKSPACE_DELETE",
        label: "Delete workspace",
        description: "Permanently delete the workspace and all its data",
      },
    ],
  },
  {
    key: "members",
    label: "Members",
    icon: UserCheck,
    color: "#2563eb",
    bg: "#eff6ff",
    permissions: [
      {
        id: "MEMBER_READ",
        label: "View members",
        description: "See all team members and their roles",
      },
      {
        id: "MEMBER_INVITE",
        label: "Invite members",
        description: "Send email invites to new team members",
      },
      {
        id: "MEMBER_REMOVE",
        label: "Remove members",
        description: "Remove members from the workspace",
      },
      {
        id: "MEMBER_ASSIGN_PERMISSIONS",
        label: "Assign permissions",
        description: "Change what each member is allowed to do",
      },
    ],
  },
  {
    key: "contacts",
    label: "Contacts",
    icon: Users,
    color: "#2E9E52",
    bg: "#e8f5ee",
    permissions: [
      {
        id: "CONTACT_READ",
        label: "View contacts",
        description: "See all contacts in the workspace",
      },
      {
        id: "CONTACT_CREATE",
        label: "Add contacts",
        description: "Create new contacts manually or via QR scan",
      },
      {
        id: "CONTACT_UPDATE",
        label: "Edit contacts",
        description: "Update contact details, notes and follow-up dates",
      },
      {
        id: "CONTACT_DELETE",
        label: "Delete contacts",
        description: "Permanently remove contacts from the workspace",
      },
    ],
  },
];

export const PRESETS: { label: string; permissions: ApiPermission[] }[] = [
  {
    label: "Viewer",
    permissions: ["WORKSPACE_READ", "MEMBER_READ", "CONTACT_READ"],
  },
  {
    label: "Contributor",
    permissions: [
      "WORKSPACE_READ",
      "MEMBER_READ",
      "MEMBER_INVITE",
      "CONTACT_READ",
      "CONTACT_CREATE",
      "CONTACT_UPDATE",
    ],
  },
  {
    label: "Full access",
    permissions: PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => p.id)),
  },
];

export type MemberStatus = "active" | "deactivated";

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

export function groupsForMember(permissions: ApiPermission[]): PermissionGroup[] {
  const set = new Set(permissions);
  return PERMISSION_GROUPS.filter((g) =>
    g.permissions.some((p) => set.has(p.id)),
  );
}

export type ApiPermission =
  | "WORKSPACE_READ"
  | "WORKSPACE_UPDATE"
  | "WORKSPACE_DELETE"
  | "MEMBER_READ"
  | "MEMBER_INVITE"
  | "MEMBER_REMOVE"
  | "MEMBER_ASSIGN_PERMISSIONS"
  | "CONTACT_READ"
  | "CONTACT_CREATE"
  | "CONTACT_UPDATE"
  | "CONTACT_DELETE"
  | "CONTACT_STATUS_OVERRIDE"
  | "CARE_CADENCE_READ"
  | "CARE_CADENCE_MANAGE"
  | "EVENT_READ"
  | "EVENT_CREATE"
  | "EVENT_UPDATE"
  | "EVENT_DELETE"
  | "EVENT_OVERRIDE"
  | "TASK_READ"
  | "TASK_CREATE"
  | "TASK_UPDATE"
  | "TASK_DELETE";

export interface PermissionsResponse {
  data: ApiPermission[];
}

export interface WorkspaceMember {
  id: string;
  email: string;
  username: string;
  image: string | null;
  isOwner: boolean;
  isInvited?: boolean;
  permissions: ApiPermission[];
}

export interface WorkspaceMembersResponse {
  data: WorkspaceMember[];
}

export interface MemberUser {
  id: string;
  email: string;
  username: string;
  image: string | null;
}

export interface MemberRecord {
  id: string;
  workspaceId: string;
  userId: string;
  permissions: ApiPermission[];
  createdAt: string;
  updatedAt: string;
  user: MemberUser;
}

export interface MemberResponse {
  data: MemberRecord;
}

export interface InviteMemberRequest {
  email: string;
  permissions: ApiPermission[];
}

export interface UpdatePermissionsRequest {
  permissions: ApiPermission[];
}

export interface AcceptInviteResponse {
  success: boolean;
  message: string;
  data: MemberRecord;
}

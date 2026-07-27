import { apiRequest } from "../api/api-client";
import {
  PermissionsResponse,
  WorkspaceMembersResponse,
  MemberResponse,
  InviteMemberRequest,
  UpdatePermissionsRequest,
  AcceptInviteResponse,
} from "../types/team.types";

export const teamRepository = {
  fetchPermissions: () =>
    apiRequest<PermissionsResponse>("/api/workspaces/permissions", { authenticated: true }),

  fetchMembers: (workspaceId: string) =>
    apiRequest<WorkspaceMembersResponse>(`/api/workspaces/${workspaceId}/members`, { authenticated: true }),

  inviteMember: (workspaceId: string, body: InviteMemberRequest) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members`, {
      method: "POST",
      body,
      authenticated: true,
    }),

  updatePermissions: (workspaceId: string, userId: string, body: UpdatePermissionsRequest) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members/${userId}/permissions`, {
      method: "PATCH",
      body,
      authenticated: true,
    }),

  removeMember: (workspaceId: string, userId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/members/${userId}`, {
      method: "DELETE",
      authenticated: true,
    }),

  acceptInvite: (inviteToken: string, command: string) =>
    apiRequest<AcceptInviteResponse>(`/api/workspaces/invite`, {
      method: "PATCH",
      body: { token: inviteToken, command },
      authenticated: true,
    }),
};

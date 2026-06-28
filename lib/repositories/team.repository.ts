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
  fetchPermissions: (token: string) =>
    apiRequest<PermissionsResponse>("/api/workspaces/permissions", { token }),

  fetchMembers: (workspaceId: string, token: string) =>
    apiRequest<WorkspaceMembersResponse>(`/api/workspaces/${workspaceId}/members`, { token }),

  inviteMember: (workspaceId: string, body: InviteMemberRequest, token: string) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members`, {
      method: "POST",
      body,
      token,
    }),

  updatePermissions: (workspaceId: string, userId: string, body: UpdatePermissionsRequest, token: string) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members/${userId}/permissions`, {
      method: "PATCH",
      body,
      token,
    }),

  removeMember: (workspaceId: string, userId: string, token: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/members/${userId}`, {
      method: "DELETE",
      token,
    }),

  acceptInvite: (inviteToken: string, command: string, authToken?: string) =>
    apiRequest<AcceptInviteResponse>(`/api/workspaces/invite`, {
      method: "PATCH",
      body: { token: inviteToken, command },
      token: authToken,
    }),
};

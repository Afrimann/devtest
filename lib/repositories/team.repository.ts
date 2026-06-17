import { apiRequest } from "../api/api-client";
import {
  PermissionsResponse,
  WorkspaceMembersResponse,
  MemberResponse,
  InviteMemberRequest,
  UpdatePermissionsRequest,
} from "../types/team.types";

export const teamRepository = {
  fetchPermissions: () =>
    apiRequest<PermissionsResponse>("/api/workspaces/permissions"),

  fetchMembers: (workspaceId: string) =>
    apiRequest<WorkspaceMembersResponse>(`/api/workspaces/${workspaceId}/users`),

  inviteMember: (workspaceId: string, body: InviteMemberRequest) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members`, {
      method: "POST",
      body,
    }),

  updatePermissions: (workspaceId: string, userId: string, body: UpdatePermissionsRequest) =>
    apiRequest<MemberResponse>(`/api/workspaces/${workspaceId}/members/${userId}/permissions`, {
      method: "PATCH",
      body,
    }),

  removeMember: (workspaceId: string, userId: string) =>
    apiRequest<void>(`/api/workspaces/${workspaceId}/members/${userId}`, {
      method: "DELETE",
    }),
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teamRepository } from "../repositories/team.repository";
import type { InviteMemberRequest, UpdatePermissionsRequest } from "../types/team.types";

export function usePermissions() {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: () => teamRepository.fetchPermissions(),
  });
}

export function useMembers(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["members", workspaceId],
    queryFn: () => teamRepository.fetchMembers(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: InviteMemberRequest) =>
      teamRepository.inviteMember(workspaceId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
  });
}

export function useUpdatePermissions(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, ...body }: UpdatePermissionsRequest & { userId: string }) =>
      teamRepository.updatePermissions(workspaceId, userId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      teamRepository.removeMember(workspaceId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
  });
}

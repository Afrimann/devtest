import { useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { teamRepository } from "../repositories/team.repository";
import { workspaceRepository } from "../repositories/workspace.repository";
import { useAuthStore } from "../stores/auth.store";
import { useWorkspaceStore } from "../stores/workspace.store";
import { useUserStore } from "../stores/user.store";
import { getErrorMessage } from "../utils/errors";
import type {
  InviteMemberRequest,
  UpdatePermissionsRequest,
} from "../types/team.types";

export function usePermissions() {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: () => {
      const token = useAuthStore.getState().accessToken!;
      return teamRepository.fetchPermissions(token);
    },
  });
}

export function useMembers(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["members", workspaceId],
    queryFn: () => {
      const token = useAuthStore.getState().accessToken!;
      return teamRepository.fetchMembers(workspaceId!, token);
    },
    enabled: !!workspaceId,
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: InviteMemberRequest) => {
      const token = useAuthStore.getState().accessToken!;
      return teamRepository.inviteMember(workspaceId, body, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not send invite. Please try again."));
    },
  });
}

export function useUpdatePermissions(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      ...body
    }: UpdatePermissionsRequest & { userId: string }) => {
      const token = useAuthStore.getState().accessToken!;
      return teamRepository.updatePermissions(workspaceId, userId, body, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update permissions. Please try again."));
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => {
      const token = useAuthStore.getState().accessToken!;
      return teamRepository.removeMember(workspaceId, userId, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to remove member"));
    },
  });
}

export function useCurrentMember() {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const currentUserEmail = useUserStore((s) => s.user?.email);
  const { data: membersData, isPending } = useMembers(workspace?.id);

  const member = useMemo(
    () => membersData?.data.find((m) => m.email === currentUserEmail),
    [membersData, currentUserEmail],
  );

  return { member, isLoading: isPending };
}

export function useAcceptInvite() {
  const router = useRouter();

  return useMutation({
    mutationFn: ({ token, command }: { token: string; command: string }) =>
      teamRepository.acceptInvite(token, command),
    onSuccess: async (response) => {
      const workspaceId = response.data.workspaceId;
      try {
        const token = useAuthStore.getState().accessToken ?? undefined;
        const ws = await workspaceRepository.getById(workspaceId, token);
        useWorkspaceStore.getState().setWorkspace(ws.data);
      } catch {
        // store update failed — navigation still proceeds
      }
      document.cookie = `workspace_id=${workspaceId}; path=/; max-age=31536000; SameSite=Lax`;
      document.cookie =
        "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
      toast.success("You've joined the workspace!");
      router.push(`/${workspaceId}/dashboard`);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Could not accept invitation. The link may have expired.",
        ),
      );
    },
  });
}

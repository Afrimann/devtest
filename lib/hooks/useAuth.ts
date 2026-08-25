"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authRepository } from "@/lib/repositories/auth.repository";
import { teamRepository } from "@/lib/repositories/team.repository";
import { workspaceRepository } from "@/lib/repositories/workspace.repository";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { resolveWorkspaces } from "@/lib/hooks/useWorkspace";
import type {
  LoginSuccessResponse,
  UserDetailsRequest,
} from "@/lib/types/auth.types";
import { isLoginMfaRequired } from "@/lib/types/auth.types";
import { getErrorMessage } from "@/lib/utils/errors";
import { resetClientState } from "@/lib/utils/reset-client-state";

const PENDING_INVITE_KEY = "pending_invite_token";

function getPendingInviteToken(): string | null {
  try {
    return localStorage.getItem(PENDING_INVITE_KEY);
  } catch {
    return null;
  }
}

function clearPendingInviteToken() {
  try {
    localStorage.removeItem(PENDING_INVITE_KEY);
  } catch {
    /* ignore */
  }
}

async function consumePendingInvite(): Promise<string | null> {
  const inviteToken = getPendingInviteToken();
  if (!inviteToken) return null;
  clearPendingInviteToken();
  try {
    const res = await teamRepository.acceptInvite(inviteToken, "accept");
    const wsId = res.data.workspaceId;
    const wsRes = await workspaceRepository.getById(wsId);
    useWorkspaceStore.getState().setWorkspace(wsRes.data);
    document.cookie = `workspace_id=${wsId}; path=/; max-age=31536000; SameSite=Lax`;
    return wsId;
  } catch {
    return null;
  }
}

async function completeLogin(
  response: LoginSuccessResponse,
  queryClient: QueryClient,
  router: ReturnType<typeof useRouter>,
) {
  resetClientState(queryClient);
  useUserStore.getState().setUser(response.data);
  const wsId = await consumePendingInvite();
  if (wsId) {
    document.cookie =
      "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
    toast.success("You've joined the workspace!");
    router.push(`/${wsId}/dashboard`);
    return;
  }
  const emptyFallback = response.data.username
    ? "/auth/workspace"
    : "/auth/details";
  try {
    await resolveWorkspaces(router, emptyFallback);
  } catch {
    toast.error("Could not load your workspaces. Please try again.");
  }
}

export function useSignup() {
  const { setPendingEmail } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authRepository.signup,
    onSuccess: (_, variables) => {
      resetClientState(queryClient);
      setPendingEmail(variables.email);
      toast.success("Account created! Check your email to verify.");
      router.push("/auth/check-email");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Sign up failed. Please try again."));
    },
  });
}

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setMfaToken = useAuthStore((s) => s.setMfaToken);

  return useMutation({
    mutationFn: authRepository.login,
    onSuccess: async (response) => {
      if (isLoginMfaRequired(response)) {
        setMfaToken(response.mfaToken);
        router.push("/auth/2fa");
        return;
      }
      if (!("data" in response) || !response.data) {
        toast.error("Login failed. Check your credentials.");
        return;
      }
      await completeLogin(response, queryClient, router);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Login failed. Check your credentials."),
      );
    },
  });
}

export function useVerifyMfa() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setMfaToken = useAuthStore((s) => s.setMfaToken);

  return useMutation({
    mutationFn: authRepository.verifyMfa,
    onSuccess: async (response) => {
      if (!response?.data) {
        toast.error("Invalid or expired code. Please try again.");
        return;
      }
      setMfaToken(null);
      await completeLogin(response, queryClient, router);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Invalid or expired code. Please try again."),
      );
    },
  });
}

export function useUserDetails() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: UserDetailsRequest) =>
      authRepository.updateProfile(data),
    onSuccess: async (response) => {
      useUserStore.getState().setUser(response.data);
      try {
        await resolveWorkspaces(router, "/auth/workspace");
      } catch {
        router.push("/auth/workspace");
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Could not save your details. Please try again.",
        ),
      );
    },
  });
}

export function useLogout() {
  const { clearAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authRepository.logout(),
    onSettled: () => {
      clearPendingInviteToken();
      clearAuth();
      useUserStore.getState().clearUser();
      useWorkspaceStore.getState().clearWorkspace();
      router.push("/auth/login");
    },
  });
}

export function useSession() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["auth", "session"],
    queryFn: () => authRepository.session(),
    retry: false,
    staleTime: 60 * 1000,
  });

  const sessionUser = query.data?.data;
  useEffect(() => {
    if (!sessionUser) return;
    const stored = useUserStore.getState().user;
    if (stored?.id === sessionUser.id) return;
    if (stored) resetClientState(queryClient);
    useUserStore.getState().setUser(sessionUser);
  }, [sessionUser, queryClient]);

  return query;
}

export function useCurrentUser() {
  const query = useQuery({
    queryKey: ["users", "me"],
    queryFn: () => authRepository.me(),
    staleTime: 60 * 1000,
  });

  const fetchedUser = query.data?.data;
  useEffect(() => {
    if (!fetchedUser) return;
    const current = useUserStore.getState().user;
    useUserStore.getState().setUser({ ...current, ...fetchedUser });
  }, [fetchedUser]);

  return query;
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UserDetailsRequest) =>
      authRepository.updateProfile(data),
    onSuccess: (response) => {
      // Store the response immediately — Sidebar, MorePage, and the
      // WhatsApp message templates read the cached user rather than calling
      // useCurrentUser themselves, so they'd otherwise stay stale. Then
      // invalidate so useCurrentUser (the profile page's actual read
      // source) refetches from the server instead of trusting this
      // client-reconstructed patch as final.
      const current = useUserStore.getState().user;
      useUserStore.getState().setUser({ ...current, ...response.data });
      queryClient.invalidateQueries({ queryKey: ["users", "me"] });
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Could not update your details. Please try again.",
        ),
      );
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: authRepository.forgotPassword,
  });
}

export function useVerifyOTP() {
  const { setPendingOtp } = useAuthStore();

  return useMutation({
    mutationFn: authRepository.verifyOTP,
    onSuccess: (_, variables) => {
      setPendingOtp(variables.otp);
      toast.success("OTP verified!");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Invalid or expired OTP."));
    },
  });
}

export function useVerifyEmail() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authRepository.verifyEmail,
    onSuccess: async (response) => {
      resetClientState(queryClient);
      useUserStore.getState().setUser(response.data);

      const profileComplete = !!response.data.username;
      const wsId = await consumePendingInvite();

      if (wsId && !profileComplete) {
        toast.success("Email verified! Complete your profile to get started.");
        router.push("/auth/details");
        return;
      }

      if (wsId) {
        document.cookie =
          "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
        toast.success("You've joined the workspace!");
        router.push(`/${wsId}/dashboard`);
        return;
      }

      if (!profileComplete) {
        toast.success("Email verified! Set up your profile.");
        router.push("/auth/details");
        return;
      }

      toast.success("Signed in!");
      try {
        await resolveWorkspaces(router, "/auth/workspace");
      } catch {
        toast.error("Could not load your workspaces. Please try again.");
        router.push("/auth/workspace");
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Verification failed. The link may have expired.",
        ),
      );
      router.push("/auth/check-email");
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: authRepository.resendVerification,
    onSuccess: () => {
      toast.success("Verification email resent! Check your inbox.");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not resend email. Please try again."),
      );
    },
  });
}

export function useResetPassword() {
  const { setPendingEmail, setPendingOtp } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.resetPassword,
    onSuccess: () => {
      setPendingEmail(null);
      setPendingOtp(null);
      toast.success("Password reset successfully! You can now log in.");
      router.push("/auth/login");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not reset password. Please try again."),
      );
    },
  });
}

export function useTokenResetPassword() {
  const { clearAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.resetPasswordWithToken,
    onSuccess: () => {
      clearAuth();
      useUserStore.getState().clearUser();
      useWorkspaceStore.getState().clearWorkspace();
      toast.success("Password reset successfully! You can now log in.");
      router.push("/auth/login");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not reset password. Please try again."),
      );
    },
  });
}

export function useVerifyMagicLink() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authRepository.verifyMagicLink,
    onSuccess: async (response) => {
      resetClientState(queryClient);
      useUserStore.getState().setUser(response.data);

      const profileComplete = !!response.data.username;
      const wsId = await consumePendingInvite();

      if (wsId && !profileComplete) {
        toast.success("Email verified! Complete your profile to get started.");
        router.push("/auth/details");
        return;
      }

      if (wsId) {
        document.cookie =
          "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
        toast.success("You've joined the workspace!");
        router.push(`/${wsId}/dashboard`);
        return;
      }

      if (!profileComplete) {
        toast.success("Email verified! Set up your profile.");
        router.push("/auth/details");
        return;
      }

      toast.success("Signed in!");
      try {
        await resolveWorkspaces(router, "/auth/workspace");
      } catch {
        toast.error("Could not load your workspaces. Please try again.");
        router.push("/auth/workspace");
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Verification failed. The link may have expired.",
        ),
      );
      router.push("/auth/check-email?type=magic-link");
    },
  });
}

// Confirms a change-password email link. Doesn't force a re-login (the
// session that requested the change is still valid) — lands back on the
// Security tab either way, so a failed/expired token can just be retried
// from there instead of leaving the user stuck on a bare spinner page.
export function useConfirmChangePassword() {
  const router = useRouter();

  function returnToSecurity() {
    const workspaceId = useWorkspaceStore.getState().workspace?.id;
    router.push(workspaceId ? `/${workspaceId}/profile?tab=security` : "/auth/login");
  }

  return useMutation({
    mutationFn: (token: string) => authRepository.confirmChangePassword(token),
    onSuccess: () => {
      toast.success("Password changed successfully.");
      returnToSecurity();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "This link is invalid or has expired."));
      returnToSecurity();
    },
  });
}

export function useMagicLink() {
  const { setPendingEmail } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.authWithMagicLink,
    onSuccess: (_, email) => {
      setPendingEmail(email);
      toast.success("Magic link sent! Check your inbox.");
      router.push("/auth/check-email?type=magic-link");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not send magic link. Please try again."),
      );
    },
  });
}

export function useWorkspaceSetup() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: { name: string }) => authRepository.workspaceSetup(data),
    onSuccess: (response) => {
      useWorkspaceStore.getState().setWorkspace(response.data);
      router.push("/auth/setting-up");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not set up workspace. Please try again."),
      );
    },
  });
}

export function useCreateWorkspace() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string }) => authRepository.workspaceSetup(data),
    onSuccess: (response) => {
      useWorkspaceStore.getState().setWorkspace(response.data);
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success(`"${response.data.name}" is ready!`);
      document.cookie = `workspace_id=${response.data.id}; path=/; max-age=31536000; SameSite=Lax`;
      router.push(`/${response.data.id}/dashboard`);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not create workspace. Please try again."),
      );
    },
  });
}

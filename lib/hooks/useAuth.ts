"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authRepository } from "@/lib/repositories/auth.repository";
import { teamRepository } from "@/lib/repositories/team.repository";
import { workspaceRepository } from "@/lib/repositories/workspace.repository";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { resolveWorkspaces } from "@/lib/hooks/useWorkspace";
import type { UserDetailsRequest } from "@/lib/types/auth.types";
import { HttpError } from "@/lib/types/api.types";
import { apiRequest } from "../api/api-client";

const PENDING_INVITE_KEY = "pending_invite_token";

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof HttpError ? error.message : fallback;
}

function getPendingInviteToken(): string | null {
  try { return localStorage.getItem(PENDING_INVITE_KEY); } catch { return null; }
}

function clearPendingInviteToken() {
  try { localStorage.removeItem(PENDING_INVITE_KEY); } catch { /* ignore */ }
}

async function consumePendingInvite(authToken: string): Promise<string | null> {
  const inviteToken = getPendingInviteToken();
  if (!inviteToken) return null;
  clearPendingInviteToken();
  try {
    const res = await teamRepository.acceptInvite(inviteToken, "accept", authToken);
    const wsId = res.data.workspaceId;
    const wsRes = await workspaceRepository.getById(wsId);
    useWorkspaceStore.getState().setWorkspace(wsRes.data);
    document.cookie = `workspace_id=${wsId}; path=/; max-age=31536000; SameSite=Lax`;
    return wsId;
  } catch {
    return null;
  }
}

export function useSignup() {
  const { setPendingEmail } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.signup,
    onSuccess: (_, variables) => {
      document.cookie = "onboarding_done=; path=/; max-age=0";
      document.cookie = "workspace_id=; path=/; max-age=0";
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
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.login,
    onSuccess: async (response) => {
      document.cookie = "onboarding_done=; path=/; max-age=0";
      document.cookie = "workspace_id=; path=/; max-age=0";
      setAuth(response.token);
      useUserStore.getState().setUser(response.data);
      const wsId = await consumePendingInvite(response.token);
      if (wsId) {
        document.cookie = "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
        toast.success("You've joined the workspace!");
        router.push(`/${wsId}/dashboard`);
        return;
      }
      const emptyFallback = response.data.username ? "/auth/workspace" : "/auth/details";
      try {
        await resolveWorkspaces(response.token, router, emptyFallback);
      } catch {
        toast.error("Could not load your workspaces. Please try again.");
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Login failed. Check your credentials."),
      );
    },
  });
}

export function useUserDetails() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: UserDetailsRequest) => {
      const { accessToken } = useAuthStore.getState();
      return authRepository.updateProfile(data, accessToken!);
    },
    onSuccess: async (response) => {
      useUserStore.getState().setUser(response.data);
      const { accessToken } = useAuthStore.getState();
      try {
        await resolveWorkspaces(accessToken!, router, "/auth/workspace");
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

export function useCurrentUser() {
  const { accessToken, isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const user = await authRepository.me(
        useAuthStore.getState().accessToken!,
      );
      useUserStore.getState().setUser(user);
      return user;
    },
    enabled: isAuthenticated && !!accessToken,
    staleTime: 5 * 60 * 1000,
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
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.verifyEmail,
    onSuccess: async (response) => {
      document.cookie = "onboarding_done=; path=/; max-age=0";
      document.cookie = "workspace_id=; path=/; max-age=0";
      setAuth(response.token);
      useUserStore.getState().setUser(response.data);

      const profileComplete = !!response.data.username;
      const wsId = await consumePendingInvite(response.token);

      if (wsId && !profileComplete) {
        toast.success("Email verified! Complete your profile to get started.");
        router.push("/auth/details");
        return;
      }

      if (wsId) {
        document.cookie = "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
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
        await resolveWorkspaces(response.token, router, "/auth/workspace");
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
      router.push("/auth/signup");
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

export function useOAuthCallback() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: async (token: string) => {
      const user = await authRepository.me(token);
      return { user, token };
    },
    onSuccess: async ({ user, token }) => {
      setAuth(token);
      useUserStore.getState().setUser(user);
      const emptyFallback = user.username ? "/auth/workspace" : "/auth/details";
      try {
        await resolveWorkspaces(token, router, emptyFallback);
      } catch {
        toast.error("Sign-in failed. Please try again.");
        router.push("/auth/login");
      }
    },
    onError: () => {
      toast.error("Sign-in failed. Please try again.");
      router.push("/auth/login");
    },
  });
}

export function useVerifyMagicLink() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authRepository.verifyMagicLink,
    onSuccess: async (response) => {
      document.cookie = "onboarding_done=; path=/; max-age=0";
      document.cookie = "workspace_id=; path=/; max-age=0";
      setAuth(response.token);
      useUserStore.getState().setUser(response.data);

      const profileComplete = !!response.data.username;
      const wsId = await consumePendingInvite(response.token);

      if (wsId && !profileComplete) {
        toast.success("Email verified! Complete your profile to get started.");
        router.push("/auth/details");
        return;
      }

      if (wsId) {
        document.cookie = "onboarding_done=1; path=/; max-age=31536000; SameSite=Lax";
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
        await resolveWorkspaces(response.token, router, "/auth/workspace");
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
      router.push("/auth");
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
    mutationFn: (data: { name: string }) => {
      const { accessToken } = useAuthStore.getState();
      return authRepository.workspaceSetup(data, accessToken!);
    },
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
    mutationFn: (data: { name: string }) => {
      const { accessToken } = useAuthStore.getState();
      return authRepository.workspaceSetup(data, accessToken!);
    },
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

export function useDeleteAllUsers() {
  const router = useRouter();
  return useMutation({
    mutationFn: () => apiRequest("/api/auth/users/all", { method: "DELETE" }),
    onSuccess: () => {
      router.replace("/auth/signup");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not delete users. Please try again"),
      );
    },
  });
}

export function useDeleteUser() {
  const router = useRouter();
  return useMutation({
    mutationFn: (ids: string[]) => apiRequest("/api/auth/users", { method: "DELETE", body: { ids } }),
    onSuccess: () => {
      router.replace("/auth/signup");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not delete users. Please try again"),
      );
    },
  });
}

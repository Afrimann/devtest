import { apiRequest } from "@/lib/api/api-client";
import type {
  SignupRequest,
  SignupResponse,
  LoginRequest,
  LoginResponse,
  VerifyMfaRequest,
  VerifyMfaResponse,
  TwoFactorStatusResponse,
  Setup2FAResponse,
  Confirm2FARequest,
  Confirm2FAResponse,
  Disable2FARequest,
  Disable2FAResponse,
  UserDetailsRequest,
  UserDetailsResponse,
  ForgotPasswordRequest,
  VerifyOTPRequest,
  ResetPasswordRequest,
  TokenResetPasswordRequest,
  MessageResponse,
  VerifyEmailResponse,
  WorkspaceSetup,
  WorkspaceSetupResponse,
  MagicLinkResponse,
  SessionResponse,
} from "@/lib/types/auth.types";
import { ChangePasswordRequest } from "../types/settings.types";

/** Mirrors toEventFormData in event.repository — the backend's file fields are multipart. */
function toUserFormData(data: UserDetailsRequest): FormData {
  const body = new FormData();
  if (data.username !== undefined) body.append("username", data.username);
  if (data.phoneNumber !== undefined) body.append("phoneNumber", data.phoneNumber);
  if (data.accountType !== undefined) body.append("accountType", data.accountType);
  if (data.gender !== undefined) body.append("gender", String(data.gender));
  if (data.image) body.append("image", data.image);
  return body;
}

export const authRepository = {
  signup: (data: SignupRequest) =>
    apiRequest<SignupResponse>("/api/auth/signup", {
      method: "POST",
      body: data,
    }),

  login: (data: LoginRequest) =>
    apiRequest<LoginResponse>("/api/auth/signin", {
      method: "POST",
      body: data,
    }),

  verifyMfa: (data: VerifyMfaRequest) =>
    apiRequest<VerifyMfaResponse>("/api/auth/2fa/verify", {
      method: "POST",
      body: data,
    }),

  get2FAStatus: () =>
    apiRequest<TwoFactorStatusResponse>("/api/auth/2fa/status", {
      authenticated: true,
    }),

  setup2FA: () =>
    apiRequest<Setup2FAResponse>("/api/auth/2fa/setup", {
      method: "POST",
      authenticated: true,
    }),

  confirm2FA: (data: Confirm2FARequest) =>
    apiRequest<Confirm2FAResponse>("/api/auth/2fa/confirm", {
      method: "POST",
      body: data,
      authenticated: true,
    }),

  disable2FA: (data: Disable2FARequest) =>
    apiRequest<Disable2FAResponse>("/api/auth/2fa/disable", {
      method: "POST",
      body: data,
      authenticated: true,
    }),

  me: () =>
    apiRequest<UserDetailsResponse>("/api/users/me", { authenticated: true }),

  session: () => apiRequest<SessionResponse>("/api/auth/session"),

  authWithMagicLink: (email: string) =>
    apiRequest<MagicLinkResponse>("/api/auth/magic-link", {
      method: "POST",
      body: { email },
    }),

  /**
   * Switches to multipart only when there's a file to send. A base64 data-URL
   * in JSON is not an accepted `image` value — the backend drops the field and
   * then rejects the request for having no valid fields at all, which surfaces
   * as "at least one of the form fields is required". Text-only updates stay
   * JSON so the onboarding details step (useUserDetails) is unaffected.
   */
  updateProfile: (data: UserDetailsRequest) =>
    apiRequest<UserDetailsResponse>("/api/users/me", {
      method: "PATCH",
      body: data.image instanceof File ? toUserFormData(data) : data,
      authenticated: true,
    }),

  workspaceSetup: (data: WorkspaceSetup) =>
    apiRequest<WorkspaceSetupResponse>("/api/workspaces", {
      method: "POST",
      body: data,
      authenticated: true,
    }),

  logout: () => apiRequest<void>("/api/auth/signout", { method: "POST" }),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiRequest<MessageResponse>("/api/auth/forgot-password", {
      method: "POST",
      body: data,
    }),

  verifyOTP: (data: VerifyOTPRequest) =>
    apiRequest<MessageResponse>("/api/auth/verify-otp", {
      method: "POST",
      body: data,
    }),

  resetPassword: (data: ResetPasswordRequest) =>
    apiRequest<MessageResponse>("/api/auth/reset-password", {
      method: "POST",
      body: data,
    }),

  verifyEmail: (token: string) =>
    apiRequest<VerifyEmailResponse>(`/api/auth/verify-email`, {
      method: "POST",
      body: { token },
    }),

  verifyMagicLink: (token: string) =>
    apiRequest<VerifyEmailResponse>(`/api/auth/verify`, {
      method: "POST",
      body: { token },
    }),

  resetPasswordWithToken: (data: TokenResetPasswordRequest) =>
    apiRequest<MessageResponse>("/api/auth/reset-password", {
      method: "POST",
      body: data,
    }),

  resendVerification: (email: string) =>
    apiRequest<MessageResponse>("/api/auth/resend-email-verification", {
      method: "POST",
      body: { email },
    }),

  changePassword: (data: ChangePasswordRequest) =>
    apiRequest<MessageResponse>("/api/auth/change-password", {
      method: "POST",
      body: { ...data, clearSessions: false },
      authenticated: true,
    }),

  // Public — the token itself is the credential (an emailed link, possibly opened on a different device), so no session cookie is required.
  confirmChangePassword: (token: string) =>
    apiRequest<MessageResponse>("/api/auth/confirm-change-password", {
      method: "POST",
      body: { token },
    }),
};

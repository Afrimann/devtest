import { apiRequest } from "@/lib/api/api-client";
import type {
  SignupRequest,
  SignupResponse,
  LoginRequest,
  LoginResponse,
  UserDetailsRequest,
  UserDetailsResponse,
  User,
  ForgotPasswordRequest,
  VerifyOTPRequest,
  ResetPasswordRequest,
  TokenResetPasswordRequest,
  MessageResponse,
  VerifyEmailResponse,
  WorkspaceSetup,
  WorkspaceSetupResponse,
  MagicLinkResponse,
} from "@/lib/types/auth.types";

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

  me: (token: string) => apiRequest<User>("/api/auth/me", { token }),

  authWithMagicLink: (email: string) =>
    apiRequest<MagicLinkResponse>("/api/auth/magic-link", {
      method: "POST",
      body: { email },
    }),

  updateProfile: (data: UserDetailsRequest, token: string) =>
    apiRequest<UserDetailsResponse>("/api/users/me", {
      method: "PATCH",
      body: data,
      token,
    }),

  workspaceSetup: (data: WorkspaceSetup, token: string) =>
    apiRequest<WorkspaceSetupResponse>("/api/workspaces", {
      method: "POST",
      body: data,
      token,
    }),

  logout: () => apiRequest<void>("/api/auth/logout", { method: "POST" }),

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
};

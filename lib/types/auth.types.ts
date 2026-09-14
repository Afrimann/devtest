export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export interface NotificationChannelPreferences {
  followUpDue: boolean;
  followUpOverdue: boolean;
  newQrContact: boolean;
  contactAssigned: boolean;
  taskDueToday: boolean;
  weeklyDigest: boolean;
}

export interface NotificationPreferences {
  inApp: NotificationChannelPreferences;
  webPush: NotificationChannelPreferences;
  email: NotificationChannelPreferences;
}

export type User = {
  id: string;
  email: string;
  username: string | null;
  emailVerified: string | null;
  fullName?: string;
  phoneNumber?: string;
  accountType?: "TYPE_1" | "TYPE_2";
  workspaceName?: string;
  image?: string | null;
  gender?: 0 | 1 | 2;
  twoFactorEnabled?: boolean;
  notificationPreferences?: NotificationPreferences;
  theme?: "light" | "dark" | "system";
  language?: string;
  timezone?: string;
  qrCodeUrl?: string;
  // Absent on the session payload, which is a valid source for the user store.
  createdAt?: string;
  updatedAt?: string;
};

export type SignupRequest = {
  email: string;
  password: string;
  invitation?: string;
};

export type SignupResponse = {
  success: boolean;
  data: User;
};

export type LoginRequest = {
  email: string;
  password: string;
};

/** Full sign-in — session cookie is set; `data` is the authenticated user. */
export type LoginSuccessResponse = {
  success: true;
  data: User;
  token?: string;
};

// Credentials accepted but 2FA is required — no session cookie yet; client must POST /api/auth/2fa/verify.
export type LoginMfaRequiredResponse = {
  success: true;
  mfaRequired: true;
  mfaToken: string;
  code: "MFA_REQUIRED";
  message: string;
};

export type LoginResponse = LoginSuccessResponse | LoginMfaRequiredResponse;

export function isLoginMfaRequired(
  response: LoginResponse,
): response is LoginMfaRequiredResponse {
  return "mfaRequired" in response && response.mfaRequired === true;
}

export type VerifyMfaRequest = {
  mfaToken: string;
  /** Authenticator code, e.g. `"787 890"`. */
  code: string;
};

export type VerifyMfaResponse = LoginSuccessResponse;

export type TwoFactorStatusResponse = {
  data: {
    enabled: boolean;
  };
};

export type Setup2FAResponse = {
  success: true;
  data: {
    secret: string;
    otpauthUrl: string;
    qrCodeDataUrl: string;
  };
};

export type Confirm2FARequest = {
  code: string;
};

export type Confirm2FAResponse = {
  success: boolean;
  message?: string;
};

export type Disable2FARequest = {
  password: string;
  code: string;
};

export type Disable2FAResponse = {
  success: boolean;
  message?: string;
};

export type UserDetailsRequest = Partial<{
  username: string;
  phoneNumber: string;
  accountType: "TYPE_1" | "TYPE_2";
  /** Multipart file, not a base64 string — see authRepository.updateProfile. */
  image: File;
  gender: 0 | 1 | 2;
}>;

export type UserDetailsResponse = {
data: {
  id: string;
  email: string;
  username: string | null;
  emailVerified: string | null;
  fullName?: string;
  phoneNumber?: string;
  accountType?: "TYPE_1" | "TYPE_2";
  workspaceName?: string;
  image?: string | null;
  gender?: 0 | 1 | 2;
  twoFactorEnabled?: boolean;
  notificationPreferences?: NotificationPreferences;
  theme?: "light" | "dark" | "system";
  language?: string;
  timezone?: string;
  qrCodeUrl?: string;
  // Absent on the session payload, which is a valid source for the user store.
  createdAt?: string;
  updatedAt?: string;};
}

export type WorkspaceSetup = {
  name: string;
};

export type Workspace = {
  id: string;
  name: string;
  latitude?: number | null;
  longitude?: number | null;
  imageKey?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceSetupResponse = {
  data: Workspace;
};

export type WorkspaceListResponse = {
  data: Workspace[];
};

export interface UpdateWorkspaceRequest {
  name?: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
  image?: File;
}

export interface UpdateWorkspaceResponse {
  data: Workspace;
}

export type ForgotPasswordRequest = {
  email: string;
};

export type VerifyOTPRequest = {
  email: string;
  otp: string;
};

export type ResetPasswordRequest = {
  email: string;
  otp: string;
  newPassword: string;
};

export type TokenResetPasswordRequest = {
  token: string;
  password: string;
};
export type MagicLinkResponse = {
  success: boolean;
  message: string;
  warning: string;
};
export type MessageResponse = {
  success: boolean;
  message: string;
};

export type SessionUser = {
  id: string;
  email: string;
  username: string | null;
  image: string | null;
  emailVerified: string | null;
};

export type SessionResponse = {
  data: SessionUser;
};

export type VerifyEmailResponse = {
  success: boolean;
  data: User;
  token: string;
};

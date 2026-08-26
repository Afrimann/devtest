import { toast } from "sonner";
import { HttpError } from "@/lib/types/api.types";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  body?: unknown;
  // True for calls that require a session (auth flows via the httpOnly
  // session cookie already, via credentials: "include") — a 401 on one of
  // these means the session expired, unlike a 401 on a public endpoint like
  // login where it just means bad credentials.
  authenticated?: boolean;
}

/** 401s that mean bad input / challenge failure — not an expired session. */
const CREDENTIAL_401_CODES = new Set([
  "MFA_REQUIRED",
  "INVALID_CODE",
  "INVALID_OTP",
  "INVALID_2FA_CODE",
  "INVALID_TOTP",
  "INVALID_TOKEN",
  "VALIDATION_ERROR",
  "AUTH_INVALID_CREDENTIALS",
  "BAD_CREDENTIALS",
]);

function handleExpiredSession() {
  if (typeof window === "undefined") return;

  useAuthStore.getState().clearAuth();
  useUserStore.getState().clearUser();
  useWorkspaceStore.getState().clearWorkspace();

  if (window.location.pathname.startsWith("/auth")) return;

  toast.error("Your session has expired. Please log in again.");
  window.location.href = "/auth/login";
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, authenticated } = options;
  const isFormData = body instanceof FormData;

  const headers: Record<string, string> = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  // Relative path so this stays same-origin and goes through the rewrite in next.config.ts, not a direct cross-origin fetch.
  const response = await fetch(endpoint, {
    method,
    headers,
    credentials: "include",
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    if (!response.ok) {
      throw new HttpError(`Request failed with status ${response.status}`, response.status);
    }
    return undefined as T;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  const bodyObj =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : undefined;
  const hasServerMessage = typeof bodyObj?.message === "string" && bodyObj.message.length > 0;
  const message = hasServerMessage
    ? (bodyObj!.message as string)
    : `Request failed with status ${response.status}`;
  const error = typeof bodyObj?.error === "string" ? bodyObj.error : undefined;
  const code = typeof bodyObj?.code === "string" ? bodyObj.code : undefined;

  if (!response.ok) {
    // Wrong 2FA codes often come back as 401 — that is not session expiry.
    const skipSessionExpiry =
      endpoint.includes("/api/auth/2fa/confirm") ||
      endpoint.includes("/api/auth/2fa/verify") ||
      endpoint.includes("/api/auth/2fa/disable") ||
      (code != null && CREDENTIAL_401_CODES.has(code));

    if (response.status === 401 && authenticated && !skipSessionExpiry) {
      handleExpiredSession();
    }

    throw new HttpError(message, response.status, error, code, hasServerMessage);
  }

  // Some auth endpoints return HTTP 200 with `{ success: false }` for invalid OTP/codes.
  if (bodyObj && bodyObj.success === false) {
    throw new HttpError(message, response.status, error, code, hasServerMessage);
  }

  return payload as T;
}

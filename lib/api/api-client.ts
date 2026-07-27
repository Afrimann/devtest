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

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let error: string | undefined;
    let code: string | undefined;
    try {
      const errorBody = await response.json();
      message = errorBody.message ?? message;
      error = errorBody.error;
      code = errorBody.code;
    } catch {
      // keep default message
    }

    if (response.status === 401 && authenticated) {
      handleExpiredSession();
    }

    throw new HttpError(message, response.status, error, code);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

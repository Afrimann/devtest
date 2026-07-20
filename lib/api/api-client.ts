import { toast } from "sonner";
import { HttpError } from "@/lib/types/api.types";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  body?: unknown;
  token?: string;
}

// A 401 on a request that carried a bearer token means that token expired or
// was revoked server-side — distinct from a 401 on an unauthenticated request
// (e.g. bad credentials on the login endpoint itself).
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
  const { method = "GET", body, token } = options;
  const isFormData = body instanceof FormData;

  const headers: Record<string, string> = {};
  // Let fetch set Content-Type (with multipart boundary) itself for FormData bodies.
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  // if (token) {
  //   headers['Authorization'] = `Bearer ${token}`
  // }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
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

    if (response.status === 401 && token) {
      handleExpiredSession();
    }

    throw new HttpError(message, response.status, error, code);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

import { HttpError } from '@/lib/types/api.types'

export const PERMISSION_DENIED_CODE = 'WORKSPACE_PERMISSION_DENIED'

export function isPermissionDeniedError(error: unknown): boolean {
  return error instanceof HttpError && (error.code === PERMISSION_DENIED_CODE || error.statusCode === 403)
}

/**
 * Prefer the server's own message — it already says exactly what's not
 * allowed. But only when the backend actually sent one: HttpError falls back
 * to a synthesized "Request failed with status 500"-style string when the
 * response body had no message, and that raw, technical text is exactly what
 * should never reach a user — always use the caller's fallback instead.
 * Same reasoning for a plain thrown Error/TypeError (e.g. "Failed to fetch"):
 * never a message a user should see, so it doesn't get a pass here either.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpError && error.hasServerMessage) return error.message
  return fallback
}

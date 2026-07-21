import { HttpError } from '@/lib/types/api.types'

export const PERMISSION_DENIED_CODE = 'WORKSPACE_PERMISSION_DENIED'

export function isPermissionDeniedError(error: unknown): boolean {
  return error instanceof HttpError && (error.code === PERMISSION_DENIED_CODE || error.statusCode === 403)
}

/** Prefer the server's own message — it already says exactly what's not allowed. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

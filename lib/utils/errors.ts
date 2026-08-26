import { HttpError } from '@/lib/types/api.types'

export const PERMISSION_DENIED_CODE = 'WORKSPACE_PERMISSION_DENIED'

export function isPermissionDeniedError(error: unknown): boolean {
  return error instanceof HttpError && (error.code === PERMISSION_DENIED_CODE || error.statusCode === 403)
}

// Only a real server-sent message escapes to the user — a synthesized "Request failed with status N" or a raw JS error always uses the fallback.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpError && error.hasServerMessage) return error.message
  return fallback
}

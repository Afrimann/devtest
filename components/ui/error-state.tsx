'use client'

import { Lock, AlertTriangle, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { isPermissionDeniedError, getErrorMessage } from '@/lib/utils/errors'

interface ErrorStateProps {
  error: unknown
  /** Shown for non-permission errors when the server didn't send a message. */
  fallbackMessage?: string
  className?: string
}

/**
 * Default template for query errors: distinguishes a 403/WORKSPACE_PERMISSION_DENIED
 * from any other failure so a permission problem never looks like an empty list.
 */
export function ErrorState({
  error,
  fallbackMessage = 'Something went wrong. Please refresh and try again.',
  className,
}: ErrorStateProps) {
  const denied = isPermissionDeniedError(error)
  const Icon: LucideIcon = denied ? Lock : AlertTriangle
  const title = denied ? "You don't have permission" : 'Could not load this'
  const message = denied
    ? getErrorMessage(error, "You don't have permission for this action. Ask a workspace owner for access.")
    : getErrorMessage(error, fallbackMessage)

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-card bg-surface px-6 py-16 text-center',
        className,
      )}
    >
      <div className="flex items-center justify-center rounded-2xl bg-surface-hover" style={{ width: 48, height: 48 }}>
        <Icon size={22} className={denied ? 'text-muted-foreground' : 'text-destructive'} />
      </div>
      <div>
        <p className="text-sm font-semibold text-heading">{title}</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs">{message}</p>
      </div>
    </div>
  )
}

import { cn } from '@/lib/utils'

/**
 * Shared loading placeholder. Per the app's loading rule, every loading state
 * is either a skeleton shaped like the content it replaces, or nothing —
 * never a spinner on its own and never literal "Loading…" text.
 *
 * `bg-surface-hover` (var(--color-surface-hover)) matches the gray the existing per-page
 * skeletons already use, so mixing this with older skeleton markup is
 * visually seamless.
 */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('animate-pulse rounded-md bg-surface-hover', className)} {...props} />
}

export { Skeleton }

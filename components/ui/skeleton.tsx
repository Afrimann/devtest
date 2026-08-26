import { cn } from '@/lib/utils'

// Shared loading placeholder — every loading state is a skeleton shaped like its content, or nothing; never spinner-only or literal "Loading…" text.
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('animate-pulse rounded-md bg-surface-hover', className)} {...props} />
}

export { Skeleton }

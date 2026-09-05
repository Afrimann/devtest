import { cn } from '@/lib/utils'

// Shared loading placeholder. In-page data loading is always a skeleton shaped
// like its content, or nothing — never spinner-only or literal "Loading…" text.
// The two exceptions are whole-screen waits with no content shape to mirror:
// the boot splash (components/ui/splash-screen.tsx) and the route-transition
// loader (app/(workspace)/[workspaceId]/loading.tsx), which are branded instead.
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('animate-pulse rounded-md bg-surface-hover', className)} {...props} />
}

export { Skeleton }

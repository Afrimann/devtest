import { Logo } from '@/components/ui/logo'

/**
 * Full-screen boot splash — shown only while the session is being resolved and
 * there is no shell to render yet (see WorkspaceShell).
 *
 * Like the route-transition loader (app/(workspace)/[workspaceId]/loading.tsx),
 * this is branded rather than a content-shaped skeleton: at cold boot we don't
 * yet know which route the user lands on, so there is no layout to mirror.
 * In-page data loading still uses skeletons — see components/ui/skeleton.tsx.
 *
 * Carries no copy of its own, since at boot there is no destination to name;
 * the route loader does show the page it's opening.
 */
export function SplashScreen() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6"
      style={{ backgroundColor: 'var(--color-surface)' }}
      role="status"
      aria-label="Loading HarvestTrack"
      data-testid="splash-screen"
    >
      <div className="flex items-center gap-2.5 animate-splash-rise">
        <Logo size={40} />
        <span className="text-2xl font-extrabold tracking-tight text-heading">
          Harvest<span className="text-primary-bright">Track</span>
        </span>
      </div>

      {/* Indeterminate track — motion is the only signal, no percentage or copy. */}
      <div
        className="h-0.5 w-40 overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--color-border)' }}
        aria-hidden="true"
      >
        <div className="h-full w-1/3 rounded-full bg-primary animate-splash-track" />
      </div>
    </div>
  )
}

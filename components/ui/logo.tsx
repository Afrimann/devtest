import { cn } from '@/lib/utils'

/**
 * The HarvestTrack app mark — the one place the logo lives.
 *
 * The artwork already includes its own dark-green rounded tile, so callers
 * render this directly instead of nesting it in a `bg-primary` wrapper (which
 * is what the old lucide Wheat/Leaf placeholders needed).
 *
 * `rounded-[22%]` clips the source corners so the mark sits cleanly on any
 * background regardless of whether the PNG ships with transparent corners.
 */
export function Logo({
  size = 32,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <img
      src="/logo.png"
      alt="HarvestTrack"
      width={size}
      height={size}
      className={cn('shrink-0 rounded-[22%] object-contain', className)}
      style={{ width: size, height: size }}
    />
  )
}

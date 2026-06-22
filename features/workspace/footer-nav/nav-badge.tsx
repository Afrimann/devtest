import { cn } from "@/lib/utils";

interface NavBadgeProps {
  count: number;
  className?: string;
}

const MAX_DISPLAY_COUNT = 9;

/**
 * Small counter pill anchored to a nav icon's top-right corner.
 * Renders nothing for counts <= 0. Counts above MAX_DISPLAY_COUNT display
 * as "9+" so the pill never grows wider than the icon it sits on.
 */
export function NavBadge({ count, className }: NavBadgeProps) {
  if (count <= 0) return null;

  return (
    <span
      aria-label={`${count} unread`}
      className={cn(
        "absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground",
        className,
      )}
    >
      {count > MAX_DISPLAY_COUNT ? `${MAX_DISPLAY_COUNT}+` : count}
    </span>
  );
}

import type { LucideIcon } from "lucide-react";

export type NavItemKey = "home" | "contacts" | "qr" | "tasks" | "more";

export interface NavItem {
  key: NavItemKey;
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Sparse map of badge counts keyed by nav item. Any key can be omitted -
 * the UI simply won't render a badge for it.
 */
export type NavBadgeCounts = Partial<Record<NavItemKey, number>>;

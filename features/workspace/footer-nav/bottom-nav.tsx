"use client";

import { useNavBadgeCounts } from "./use-nav-badge-counts";
import { buildNavItems, NAV_SPLIT_INDEX, buildQrNavItem } from "./bottom-nav.config";
import { NavLink } from "./nav-link";
import { QrFab } from "./qr-fab";

interface BottomNavProps {
  workspaceId: string;
}

export function BottomNav({ workspaceId }: BottomNavProps) {
  const { data: badgeCounts } = useNavBadgeCounts();
  const navItems = buildNavItems(workspaceId);
  const qrItem = buildQrNavItem(workspaceId);

  const leftItems = navItems.slice(0, NAV_SPLIT_INDEX);
  const rightItems = navItems.slice(NAV_SPLIT_INDEX);

  return (
    <nav
      aria-label="Primary"
      // Visibility is owned by WorkspaceShell's `useIsMobile()` gate (max-width: 1024px),
      // which is wider than Tailwind's `md`. A breakpoint class here would re-hide the
      // nav between 768px and 1024px, where the sidebar is already a drawer.
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch border-t bg-white pb-[env(safe-area-inset-bottom)]"
      style={{ borderColor: 'var(--color-border)' }}
    >
      {leftItems.map((item) => (
        <NavLink key={item.key} item={item} badgeCount={badgeCounts?.[item.key]} />
      ))}

      <QrFab item={qrItem} />

      {rightItems.map((item) => (
        <NavLink key={item.key} item={item} badgeCount={badgeCounts?.[item.key]} />
      ))}
    </nav>
  );
}

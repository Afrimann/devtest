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
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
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

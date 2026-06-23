import { ClipboardCheck, Home, MoreVertical, QrCode, Users, UserCog2Icon } from "lucide-react";

import type { NavItem } from "./bottom-nav.types";

export function buildNavItems(workspaceId: string): NavItem[] {
  return [
    { key: "home", label: "Home", href: `/${workspaceId}/dashboard`, icon: Home },
    { key: "contacts", label: "Contacts", href: `/${workspaceId}/contacts`, icon: Users },
    { key: "tasks", label: "Team", href: `/${workspaceId}/team`, icon: UserCog2Icon },
    { key: "more", label: "More", href: `/${workspaceId}/more`, icon: MoreVertical },
  ];
}

export const NAV_SPLIT_INDEX = 2;

export function buildQrNavItem(workspaceId: string): NavItem {
  return {
    key: "qr",
    label: "QR",
    href: `/${workspaceId}/qr`,
    icon: QrCode,
  };
}

"use client";

import { usePathname } from "next/navigation";

/**
 * Resolves whether a nav href represents the currently active route.
 * "/" only matches the exact root; every other href also matches its
 * nested routes (e.g. "/contacts" stays active on "/contacts/123").
 */
export function useIsNavItemActive(href: string): boolean {
  const pathname = usePathname();

  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

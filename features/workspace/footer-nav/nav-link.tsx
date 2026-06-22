"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { useIsNavItemActive } from "./use-active-nav-item";
import { cn } from "@/lib/utils";

import { NavBadge } from "./nav-badge";
import type { NavItem } from "./bottom-nav.types";

interface NavLinkProps {
  item: NavItem;
  badgeCount?: number;
}

export function NavLink({ item, badgeCount = 0 }: NavLinkProps) {
  const isActive = useIsNavItemActive(item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2 outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      <motion.span whileTap={{ scale: 0.88 }} className="relative flex items-center justify-center">
        <Icon
          className={cn("h-6 w-6 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}
          strokeWidth={isActive ? 2.25 : 2}
        />
        <NavBadge count={badgeCount} />
      </motion.span>

      <span
        className={cn(
          "text-[11px] font-medium leading-none transition-colors",
          isActive ? "text-primary" : "text-muted-foreground",
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

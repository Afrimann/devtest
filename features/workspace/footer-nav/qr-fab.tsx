"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { useIsNavItemActive } from "./use-active-nav-item";

import type { NavItem } from "./bottom-nav.types";

interface QrFabProps {
  item: NavItem;
}

export function QrFab({ item }: QrFabProps) {
  const isActive = useIsNavItemActive(item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className="relative -top-6 flex flex-1 flex-col items-center justify-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      <span aria-hidden className="absolute inset-0 -z-10 mx-auto h-16 w-16 rounded-full bg-primary/25 blur-md" />

      <motion.span
        whileTap={{ scale: 0.92 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30 ring-4 ring-background"
      >
        <Icon className="h-6 w-6 text-primary-foreground" strokeWidth={2.25} />
      </motion.span>

      <span className="text-[11px] font-medium leading-none text-muted-foreground">{item.label}</span>
    </Link>
  );
}

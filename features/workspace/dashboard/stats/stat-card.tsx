"use client";

import { motion } from "framer-motion";

import { STAT_TONE_PALETTE } from "./stat-tone";
import type { StatCardData } from "./stat-card.types";

interface StatCardProps {
  stat: StatCardData;
}

export function StatCard({ stat }: StatCardProps) {
  const palette = STAT_TONE_PALETTE[stat.tone];
  const Icon = stat.icon;

  return (
    <motion.div
      whileHover={{ y: -2, borderColor: "var(--color-border)" }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="rounded-lg border bg-white p-4 sm:p-5"
      style={{ borderColor: "var(--color-border-card)" }}
      role="group"
      aria-label={`${stat.label}: ${stat.value}, ${stat.subtext}`}
    >
      <div className="flex items-start justify-between">
        <p
          className="font-semibold uppercase leading-tight text-muted-foreground"
          style={{ fontSize: 8, letterSpacing: "0.06em" }}
        >
          {stat.label}
        </p>

        <div
          aria-hidden="true"
          className="ml-2 flex shrink-0 items-center justify-center rounded-xl"
          style={{ width: 25, height: 25, backgroundColor: palette.iconBg }}
        >
          <Icon size={12} color={palette.iconColor} />
        </div>
      </div>

      <p className="mb-1 font-bold leading-none text-heading text-2xl">
        {stat.value}
      </p>

      <p className="font-medium" style={{ fontSize: 'var(--font-size-sm)', color: palette.textColor }}>
        {stat.subtext}
      </p>
    </motion.div>
  );
}

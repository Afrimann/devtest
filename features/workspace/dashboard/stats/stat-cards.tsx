"use client";

import { motion } from "framer-motion";

import { StatCard } from "./stat-card";
import { StatCardSkeleton } from "./stat-card-skeleton";
import { DEFAULT_STATS } from "./stat-cards.config";
import type { StatCardData } from "./stat-card.types";

interface StatCardsProps {
  stats?: StatCardData[];
  isLoading?: boolean;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Dashboard summary grid. Pass live `stats` from useDashboardStats once
 * it's wired to your analytics endpoint - falls back to DEFAULT_STATS so
 * this still renders sensibly on its own.
 */
export function StatCards({ stats = DEFAULT_STATS, isLoading = false }: StatCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {stats.map((stat) => (
        <motion.div key={stat.key} variants={cardVariants}>
          <StatCard stat={stat} />
        </motion.div>
      ))}
    </motion.div>
  );
}

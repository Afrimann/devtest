import type { StatTone, StatTonePalette } from "./stat-card.types";

/**
 * Your original colors, centralized once instead of repeated on every
 * stat object. Change a hex here and every card sharing that tone
 * updates with it.
 */
export const STAT_TONE_PALETTE: Record<StatTone, StatTonePalette> = {
  green: { iconColor: "#2E9E52", iconBg: "#E8F5EE", textColor: "#2E9E52" },
  blue: { iconColor: "#3B82F6", iconBg: "#EAF2FE", textColor: "#3B82F6" },
  neutral: { iconColor: "#9CA3AF", iconBg: "#F3F4F6", textColor: "#6B7280" },
};

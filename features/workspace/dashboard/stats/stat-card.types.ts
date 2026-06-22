import type { LucideIcon } from "lucide-react";

/** Maps to a fixed color pairing in STAT_TONE_PALETTE - add a tone there before using it here. */
export type StatTone = "green" | "blue" | "neutral";

export interface StatCardData {
  key: string;
  label: string;
  value: string;
  subtext: string;
  icon: LucideIcon;
  tone: StatTone;
}

export interface StatTonePalette {
  iconColor: string;
  iconBg: string;
  textColor: string;
}

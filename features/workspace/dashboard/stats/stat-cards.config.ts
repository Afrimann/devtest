import { Church, QrCode, TrendingUp, Users } from "lucide-react";

import type { StatCardData } from "./stat-card.types";

/**
 * Fallback data shown before live data loads. Real numbers should come
 * from useDashboardStats - don't hand-edit this for actual reporting.
 *
 * "submissions" uses the blue tone (it's a conversion-rate stat, not a
 * growth stat) and "joined-church" uses green to match the rest - your
 * original draft had these swapped/grayed out, fixed here.
 */
export const DEFAULT_STATS: StatCardData[] = [
  {
    key: "contacts",
    label: "Total contacts",
    value: "30",
    subtext: "+12 this week",
    icon: Users,
    tone: "green",
  },
  {
    key: "qr-scans",
    label: "QR scans (30d)",
    value: "1,601",
    subtext: "+34%",
    icon: QrCode,
    tone: "green",
  },
  {
    key: "submissions",
    label: "Submissions",
    value: "987",
    subtext: "62% conv.",
    icon: TrendingUp,
    tone: "blue",
  },
  {
    key: "joined-church",
    label: "Joined church",
    value: "3",
    subtext: "+3 this month",
    icon: Church,
    tone: "green",
  },
];

import type {
  AnalyticsSegmentedSummaryResponse,
  RecentContactAnalytics,
} from '@/lib/types/analytics.types'

// feature/action pairs from /analytics/summary, verified against /analytics/team on 2026-08-03 — CONTACT/CREATED undercounts, use contactSeriesByDay() instead.
export const SUMMARY_KEYS = {
  qrSubmission: { feature: 'CONTACT_INVITE', action: 'SUBMITTED' },
  qrCodeCreated: { feature: 'CONTACT_INVITE', action: 'CREATED' },
  statusChanged: { feature: 'CONTACT', action: 'STATUS_CHANGED' },
} as const

type SummaryKey = (typeof SUMMARY_KEYS)[keyof typeof SUMMARY_KEYS]

export interface DaySeriesPoint {
  /** MM-DD, for the x-axis. */
  date: string
  total: number
  viaQr: number
}

/** UTC day key, matching the day boundaries the API buckets periods on. */
function dayKey(isoDate: string): string {
  return isoDate.slice(0, 10)
}

function shortLabel(dayKeyValue: string): string {
  return dayKeyValue.slice(5)
}

/** Every UTC day from `from` to `to` inclusive, so gaps render as zero. */
function eachDay(from: string, to: string): string[] {
  const days: string[] = []
  const cursor = new Date(`${dayKey(from)}T00:00:00.000Z`)
  const end = new Date(`${dayKey(to)}T00:00:00.000Z`)
  // Guard against an inverted range spinning forever.
  while (cursor <= end && days.length < 400) {
    days.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return days
}

// Daily contact counts from the recent-contacts endpoint (viaQr is a row field there) — bounded by the caller's fetch limit, capped at 50.
export function contactSeriesByDay(
  contacts: RecentContactAnalytics[],
  from: string,
  to: string,
): DaySeriesPoint[] {
  const buckets = new Map<string, { total: number; viaQr: number }>()

  for (const contact of contacts) {
    const key = dayKey(contact.createdAt)
    const bucket = buckets.get(key) ?? { total: 0, viaQr: 0 }
    bucket.total += 1
    if (contact.viaQr) bucket.viaQr += 1
    buckets.set(key, bucket)
  }

  return eachDay(from, to).map((key) => ({
    date: shortLabel(key),
    total: buckets.get(key)?.total ?? 0,
    viaQr: buckets.get(key)?.viaQr ?? 0,
  }))
}

function countIn(rows: { feature: string; action: string; count: number }[], key: SummaryKey): number {
  return rows
    .filter((row) => row.feature === key.feature && row.action === key.action)
    .reduce((sum, row) => sum + row.count, 0)
}

// Per-day QR submissions from the segmented summary — unlike contact creation, this event is complete (see SUMMARY_KEYS above).
export function qrSubmissionSeriesByDay(
  response: AnalyticsSegmentedSummaryResponse | undefined,
): { date: string; submissions: number }[] {
  return (response?.data ?? []).map((period) => ({
    date: shortLabel(dayKey(period.periodStart)),
    submissions: countIn(period.summary, SUMMARY_KEYS.qrSubmission),
  }))
}

/** Flat feature/action totals across every period in a segmented response. */
export function summaryTotal(
  response: AnalyticsSegmentedSummaryResponse | undefined,
  key: SummaryKey,
): number {
  return (response?.data ?? []).reduce((sum, period) => sum + countIn(period.summary, key), 0)
}

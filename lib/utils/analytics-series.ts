import type {
  AnalyticsSegmentedSummaryResponse,
  RecentContactAnalytics,
} from '@/lib/types/analytics.types'

/**
 * feature/action pairs emitted by /analytics/summary.
 *
 * Verified against the live API on 2026-08-03 (90-day window) — the OpenAPI
 * spec documents the shape but not the values.
 *
 * Cross-checking each against /analytics/team over the same window:
 *   CONTACT_INVITE/SUBMITTED = 2 vs contactsViaQr   2  ✓
 *   CONTACT_INVITE/CREATED   = 7 vs invitesCreated  7  ✓
 *   CONTACT/STATUS_CHANGED   = 7 vs statusMoved     7  ✓
 *   CONTACT/CREATED          = 1 vs contactsCreated 33 ✗
 *
 * CONTACT/CREATED is therefore NOT a usable count of contacts created — the
 * event only fires on some creation paths. Anything needing true contact
 * counts must use contactSeriesByDay() below instead. The other three agree
 * exactly and are safe to chart.
 */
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

/**
 * Daily contact counts derived from the recent-contacts endpoint rather than
 * the summary endpoint, because `viaQr` there is a field on the contact row
 * itself — so these totals reconcile with the dashboard stat cards.
 *
 * Bounded by whatever limit the caller fetched (the endpoint caps at 50), so
 * a very busy workspace will only see its most recent contacts here.
 */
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

/**
 * Per-day QR submissions from the segmented summary. Unlike contact creation,
 * this event is complete — see the cross-check in SUMMARY_KEYS above.
 */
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

import type { AnalyticsRange } from '@/lib/types/analytics.types'

export type RangePreset = '7' | '30' | '90' | 'all'

export const RANGE_PRESET_LABELS: Record<RangePreset, string> = {
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  '90': 'Last 90 days',
  all: 'All time',
}

export function last30Days(): AnalyticsRange {
  return rangeFromPreset('30')
}

// Rounded to the minute so repeated calls within the same minute (e.g.
// navigating away from an analytics page and back) resolve to the exact
// same {from, to} value — otherwise the fresh timestamp on every call would
// make the query key look "new" each time, defeating the cache and
// staleTime entirely.
function roundToMinute(date: Date): Date {
  const ms = 60 * 1000
  return new Date(Math.floor(date.getTime() / ms) * ms)
}

export function rangeFromPreset(preset: RangePreset): AnalyticsRange {
  if (preset === 'all') return {}
  const to = roundToMinute(new Date())
  const from = new Date(to)
  from.setDate(from.getDate() - Number(preset))
  return { from: from.toISOString(), to: to.toISOString() }
}

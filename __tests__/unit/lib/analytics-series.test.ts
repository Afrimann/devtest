import { describe, it, expect } from 'vitest'
import { contactSeriesByDay, qrSubmissionSeriesByDay, summaryTotal, SUMMARY_KEYS } from '@/lib/utils/analytics-series'
import type { RecentContactAnalytics, AnalyticsSegmentedSummaryResponse } from '@/lib/types/analytics.types'

function contact(createdAt: string, viaQr: boolean): RecentContactAnalytics {
  return { id: createdAt + viaQr, firstName: 'A', status: 1, viaQr, createdAt }
}

describe('contactSeriesByDay', () => {
  it('emits one point per day across the range, zero-filling days with no contacts', () => {
    const series = contactSeriesByDay([], '2026-07-01T10:00:00.000Z', '2026-07-05T10:00:00.000Z')

    expect(series.map((p) => p.date)).toEqual(['07-01', '07-02', '07-03', '07-04', '07-05'])
    expect(series.every((p) => p.total === 0 && p.viaQr === 0)).toBe(true)
  })

  it('counts contacts into their UTC day and tracks the via-QR subset', () => {
    const series = contactSeriesByDay(
      [
        contact('2026-07-02T08:00:00.000Z', false),
        contact('2026-07-02T23:59:00.000Z', true),
        contact('2026-07-04T00:00:00.000Z', true),
      ],
      '2026-07-01T00:00:00.000Z',
      '2026-07-04T00:00:00.000Z',
    )

    expect(series).toEqual([
      { date: '07-01', total: 0, viaQr: 0 },
      { date: '07-02', total: 2, viaQr: 1 },
      { date: '07-03', total: 0, viaQr: 0 },
      { date: '07-04', total: 1, viaQr: 1 },
    ])
  })

  it('treats viaQr contacts as part of the total, not a separate bucket', () => {
    const [point] = contactSeriesByDay(
      [contact('2026-07-01T01:00:00.000Z', true)],
      '2026-07-01T00:00:00.000Z',
      '2026-07-01T00:00:00.000Z',
    )

    expect(point).toEqual({ date: '07-01', total: 1, viaQr: 1 })
  })

  it('does not run away when the range is inverted', () => {
    const series = contactSeriesByDay([], '2026-07-05T00:00:00.000Z', '2026-07-01T00:00:00.000Z')
    expect(series).toEqual([])
  })

  it('ignores contacts that fall outside the requested range', () => {
    const series = contactSeriesByDay(
      [contact('2026-06-01T00:00:00.000Z', false)],
      '2026-07-01T00:00:00.000Z',
      '2026-07-02T00:00:00.000Z',
    )

    expect(series.every((p) => p.total === 0)).toBe(true)
  })
})

describe('qrSubmissionSeriesByDay', () => {
  const response: AnalyticsSegmentedSummaryResponse = {
    segment: 'daily',
    data: [
      {
        periodStart: '2026-07-01T00:00:00.000Z',
        periodEnd: '2026-07-01T23:59:59.999Z',
        summary: [
          { feature: 'CONTACT_INVITE', action: 'SUBMITTED', count: 3 },
          { feature: 'CONTACT', action: 'CREATED', count: 9 },
        ],
      },
      {
        periodStart: '2026-07-02T00:00:00.000Z',
        periodEnd: '2026-07-02T23:59:59.999Z',
        summary: [{ feature: 'CONTACT', action: 'STATUS_CHANGED', count: 4 }],
      },
    ],
  }

  it('reads only the QR submission rows, ignoring other features', () => {
    expect(qrSubmissionSeriesByDay(response)).toEqual([
      { date: '07-01', submissions: 3 },
      { date: '07-02', submissions: 0 },
    ])
  })

  it('returns an empty series when the query has not resolved', () => {
    expect(qrSubmissionSeriesByDay(undefined)).toEqual([])
  })

  it('totals a key across every period', () => {
    expect(summaryTotal(response, SUMMARY_KEYS.qrSubmission)).toBe(3)
    expect(summaryTotal(response, SUMMARY_KEYS.statusChanged)).toBe(4)
    expect(summaryTotal(response, SUMMARY_KEYS.qrCodeCreated)).toBe(0)
  })
})

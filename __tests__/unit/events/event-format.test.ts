import { describe, it, expect } from 'vitest'
import { isPastDateTime } from '@/features/workspace/events/event-format'

function at(year: number, month: number, day: number, hour: number, minute = 0): Date {
  return new Date(year, month - 1, day, hour, minute, 0, 0)
}

describe('isPastDateTime', () => {
  const now = at(2026, 8, 20, 14, 0) // 20 Aug 2026, 2:00pm

  it('is true for a date and time before now', () => {
    expect(isPastDateTime('2026-08-20', '09:00', now)).toBe(true)
  })

  it('is true for a past date regardless of time of day', () => {
    expect(isPastDateTime('2026-08-19', '23:59', now)).toBe(true)
  })

  it('is false for today at a later time', () => {
    expect(isPastDateTime('2026-08-20', '15:00', now)).toBe(false)
  })

  it('is false for a future date at any time', () => {
    expect(isPastDateTime('2026-08-21', '00:00', now)).toBe(false)
  })

  it('is false exactly at the current minute (not strictly before now)', () => {
    expect(isPastDateTime('2026-08-20', '14:00', now)).toBe(false)
  })

  it('is false when date or time is missing', () => {
    expect(isPastDateTime('', '09:00', now)).toBe(false)
    expect(isPastDateTime('2026-08-19', '', now)).toBe(false)
  })
})

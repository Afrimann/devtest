import { describe, it, expect } from 'vitest'
import { todayPresetValue, futurePresetValue } from '@/features/workspace/tasks/DueAtField'

function at(year: number, month: number, day: number, hour: number, minute = 0): Date {
  return new Date(year, month - 1, day, hour, minute, 0, 0)
}

describe('todayPresetValue', () => {
  it('lands on the default hour (9am) when the day has not reached it yet', () => {
    const now = at(2026, 8, 20, 7, 30) // 7:30am
    expect(todayPresetValue(now)).toBe('2026-08-20T09:00')
  })

  it('lands a few minutes from now, not the default hour, once 9am has passed', () => {
    const now = at(2026, 8, 20, 14, 0) // 2:00pm — well past 9am
    const value = todayPresetValue(now)
    // Must not be the (already past) 9am default...
    expect(value).not.toBe('2026-08-20T09:00')
    // ...and must not be before `now` itself.
    expect(new Date(value).getTime()).toBeGreaterThanOrEqual(now.getTime())
  })

  it('never produces a value earlier than now, right at the 9am boundary', () => {
    const now = at(2026, 8, 20, 9, 0) // exactly 9:00am
    const value = todayPresetValue(now)
    expect(new Date(value).getTime()).toBeGreaterThanOrEqual(now.getTime())
  })
})

describe('futurePresetValue', () => {
  it('sets tomorrow at the default hour regardless of the current time', () => {
    const now = at(2026, 8, 20, 22, 45) // late at night
    expect(futurePresetValue(now, 1)).toBe('2026-08-21T09:00')
  })

  it('sets a week out at the default hour', () => {
    const now = at(2026, 8, 20, 9, 0)
    expect(futurePresetValue(now, 7)).toBe('2026-08-27T09:00')
  })

  it('rolls over a month boundary correctly', () => {
    const now = at(2026, 8, 30, 9, 0)
    expect(futurePresetValue(now, 7)).toBe('2026-09-06T09:00')
  })
})

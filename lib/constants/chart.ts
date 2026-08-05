/**
 * Recharts takes colours as literal strings on props (`fill`, `stroke`) rather
 * than as classes, so it can't consume the Tailwind tokens the rest of the UI
 * uses. These mirror the palette in globals.css — keep them in sync.
 */
export const CHART_COLORS = {
  /** Primary series — matches the brand green used across the app. */
  primary: '#2E9E52',
  /** Darker primary, for line strokes that sit on top of a fill. */
  primaryStroke: '#1a6b3c',
  /** Secondary series (e.g. the via-QR slice of a total). */
  accent: '#14b8a6',
  /** Warm secondary series (e.g. per-member bars in the event report). */
  warm: '#d97706',
  /** var(--color-border-subtle) — gridlines. */
  grid: '#f3f4f6',
  /** var(--color-subtle) — axis ticks. */
  axis: '#9ca3af',
} as const

/** Shared axis/grid props so every chart lines up without repeating literals. */
export const AXIS_TICK = { fontSize: 11, fill: CHART_COLORS.axis } as const
export const AXIS_TICK_LABEL = { fontSize: 12, fill: CHART_COLORS.axis } as const

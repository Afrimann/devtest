'use client'

import { useEffect } from 'react'

const HELP_CACHE_PREFIX = 'harvesttrack-help'

/**
 * Registers the Help Centre's offline cache — production only.
 *
 * `/help-sw.js` is served from the root, so its scope is `/` and it sees every
 * request on the origin, including all `/_next/static` chunks. In production
 * those filenames are content-hashed, so serving them cache-first is safe. In
 * development they are not: the worker keeps handing back the previously cached
 * bundle, so edits appear to have no effect and client navigations resolve from
 * cache without ever suspending (which suppresses route loading states).
 *
 * So in dev we don't just skip registration — we actively tear down any worker
 * and cache left behind by an earlier run, otherwise a developer who once
 * opened /help stays stuck on stale code with no obvious cause.
 */
export function useHelpOfflineCache() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

    if (process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/help-sw.js').catch(() => {
        // Offline caching is a progressive enhancement — safe to no-op if it fails.
      })
      return
    }

    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => registrations.map((registration) => registration.unregister()))
      .catch(() => {})

    if ('caches' in window) {
      caches
        .keys()
        .then((keys) =>
          keys.filter((key) => key.startsWith(HELP_CACHE_PREFIX)).map((key) => caches.delete(key)),
        )
        .catch(() => {})
    }
  }, [])
}

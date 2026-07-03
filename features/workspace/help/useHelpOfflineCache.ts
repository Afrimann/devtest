'use client'

import { useEffect } from 'react'

export function useHelpOfflineCache() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/help-sw.js').catch(() => {
      // Offline caching is a progressive enhancement — safe to no-op if it fails.
    })
  }, [])
}

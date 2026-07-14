'use client'

import { useSyncExternalStore } from 'react'
import { useAuthStore } from '@/lib/stores/auth.store'

function subscribe(callback: () => void) {
  if (useAuthStore.persist?.hasHydrated()) return () => {}
  return useAuthStore.persist?.onFinishHydration(callback) ?? (() => {})
}

function getSnapshot() {
  return useAuthStore.persist?.hasHydrated() ?? false
}

function getServerSnapshot() {
  return false
}

export function useAuthHydrated() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

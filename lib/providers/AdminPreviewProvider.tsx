"use client"

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react"

const AdminPreviewContext = createContext(false)

function subscribeToPreviewNavigation(onChange: () => void) {
  window.addEventListener("popstate", onChange)
  return () => window.removeEventListener("popstate", onChange)
}

function getPreviewModeSnapshot() {
  const { pathname, search } = window.location
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/")
  return (
    (process.env.NODE_ENV === "development" ||
      process.env.NEXT_PUBLIC_ADMIN_PREVIEW_ENABLED === "true") &&
    isAdminPath &&
    new URLSearchParams(search).get("preview") === "1"
  )
}

export function AdminPreviewProvider({
  previewMode,
  children,
}: {
  previewMode: boolean
  children: ReactNode
}) {
  return (
    <AdminPreviewContext.Provider value={previewMode}>
      {children}
    </AdminPreviewContext.Provider>
  )
}

export function useAdminPreview() {
  return useContext(AdminPreviewContext)
}

export function useAdminPreviewRoute() {
  return useSyncExternalStore<boolean | null>(
    subscribeToPreviewNavigation,
    getPreviewModeSnapshot,
    () => null,
  )
}

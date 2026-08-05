'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Lets a dynamic route (contacts/[id], events/[id]) surface its entity's name
 * as the page title in the shell-mounted headers — desktop breadcrumb leaf,
 * mobile header, and the browser tab — without the shell knowing how to fetch
 * the entity.
 *
 * While `isLoading` is true the desktop breadcrumb leaf renders a skeleton
 * bar (never the string "Loading…"), and the mobile header falls back to the
 * static section title.
 */
export interface PageTitleOverride {
  /** Entity display name; null while unknown. */
  title: string | null
  isLoading: boolean
}

interface PageHeaderContextValue {
  override: PageTitleOverride | null
  setOverride: (override: PageTitleOverride | null) => void
}

const PageHeaderContext = createContext<PageHeaderContextValue | null>(null)

export function PageHeaderProvider({ children }: { children: React.ReactNode }) {
  const [override, setOverride] = useState<PageTitleOverride | null>(null)
  const value = useMemo(() => ({ override, setOverride }), [override])
  return <PageHeaderContext.Provider value={value}>{children}</PageHeaderContext.Provider>
}

export function usePageHeader(): PageHeaderContextValue {
  const ctx = useContext(PageHeaderContext)
  // Outside the workspace shell (tests, storybook) fall back to a no-op so
  // detail components stay renderable in isolation.
  return ctx ?? { override: null, setOverride: () => {} }
}

/**
 * Call from a dynamic route's page component. Registers the entity title for
 * the shell headers and mirrors it into the browser tab, matching the
 * "%s | HarvestTrack" template used by route metadata.
 */
export function useEntityPageTitle(title: string | undefined, isLoading: boolean) {
  const { setOverride } = usePageHeader()

  useEffect(() => {
    setOverride({ title: title ?? null, isLoading })
    return () => setOverride(null)
  }, [title, isLoading, setOverride])

  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} | HarvestTrack`
    return () => {
      document.title = previous
    }
  }, [title])
}

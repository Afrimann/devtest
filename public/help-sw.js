// Minimal offline cache for the Help Centre section.
// Stale-while-revalidate for the /help route and its build assets only —
// this is not a full app PWA/manifest, just enough to read cached FAQ
// articles without a connection.
// Bumping this version purges the previous cache via the activate handler
// below — the recovery path for anyone already holding stale entries.
const CACHE_NAME = 'harvesttrack-help-v2'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  const isHelpRoute = url.pathname.includes('/help')
  const isBuildAsset = url.pathname.startsWith('/_next/static')
  if (!isHelpRoute && !isBuildAsset) return

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request)
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone())
          return response
        })
        .catch(() => cached)
      return cached || networkFetch
    }),
  )
})

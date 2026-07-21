export interface GeocodeResult {
  lat: number
  lng: number
}

// Uses Nominatim (OpenStreetMap) — no API key required. Usage policy asks for
// reasonable rate limits; fine at this app's traffic level called directly
// from the browser, but would need a server-side proxy if usage grows.
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

export async function geocodeAddress(query: string): Promise<GeocodeResult | null> {
  const url = `${NOMINATIM_BASE}/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Geocoding request failed')

  const results: { lat: string; lon: string }[] = await response.json()
  const first = results[0]
  if (!first) return null

  return { lat: parseFloat(first.lat), lng: parseFloat(first.lon) }
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error('Reverse geocoding request failed')
    const result: { display_name?: string } = await response.json()
    return result.display_name ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`
  }
}

export interface GeocodeResult {
  lat: number
  lng: number
}

export interface AddressSuggestion extends GeocodeResult {
  displayName: string
}

// Nominatim (OpenStreetMap) — no API key required. Usage policy asks for
// reasonable rate limits; fine at this app's traffic level called directly
// from the browser, but would need a server-side proxy if usage grows.
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

// Photon (Komoot) — also free/keyless and built on OSM data, but indexed for
// typeahead: it does fuzzy/partial matching and ranks named places (shops,
// landmarks) that Nominatim's stricter search often misses.
const PHOTON_BASE = 'https://photon.komoot.io/api'

interface PhotonProperties {
  name?: string
  housenumber?: string
  street?: string
  city?: string
  state?: string
  country?: string
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: PhotonProperties
}

function formatPhotonLabel(props: PhotonProperties): string {
  const streetLine = [props.housenumber, props.street].filter(Boolean).join(' ')
  const parts = [
    props.name && props.name !== streetLine ? props.name : null,
    streetLine || null,
    props.city ?? null,
    props.state ?? null,
    props.country ?? null,
  ].filter((part): part is string => Boolean(part))
  return parts.join(', ') || props.name || 'Unknown location'
}

export async function searchAddresses(
  query: string,
  limit = 5,
  bias?: { lat: number; lng: number },
): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({ q: query, limit: String(limit) })
  if (bias) {
    params.set('lat', String(bias.lat))
    params.set('lon', String(bias.lng))
  }
  const url = `${PHOTON_BASE}/?${params.toString()}`
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Geocoding request failed')

  const { features }: { features: PhotonFeature[] } = await response.json()
  return features.map((f) => ({
    lat: f.geometry.coordinates[1],
    lng: f.geometry.coordinates[0],
    displayName: formatPhotonLabel(f.properties),
  }))
}

export async function geocodeAddress(query: string): Promise<GeocodeResult | null> {
  const [first] = await searchAddresses(query, 1)
  return first ?? null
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

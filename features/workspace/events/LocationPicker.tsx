'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import type { LeafletEvent, Marker as LeafletMarker } from 'leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Search, Loader2, LocateFixed } from 'lucide-react'
import { geocodeAddress } from '@/lib/utils/geocoding'

// Bundlers can't resolve Leaflet's default marker image paths at build time —
// point the default icon at the CDN instead.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const WORLD_CENTER: [number, number] = [20, 0]
const WORLD_ZOOM = 2
const PIN_ZOOM = 15

export interface Coordinates {
  lat: number
  lng: number
}

interface LocationPickerProps {
  value: Coordinates | null
  onChange: (coords: Coordinates) => void
}

function ClickHandler({ onPick }: { onPick: (coords: Coordinates) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom])
  return null
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [search, setSearch] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number } | null>(null)

  async function handleSearch() {
    if (!search.trim() || searching) return
    setSearching(true)
    setSearchError(null)
    try {
      const result = await geocodeAddress(search)
      if (!result) {
        setSearchError(`Could not find "${search}".`)
        return
      }
      onChange({ lat: result.lat, lng: result.lng })
      setFlyTo({ center: [result.lat, result.lng], zoom: PIN_ZOOM })
    } catch {
      setSearchError('Search failed. Please try again.')
    } finally {
      setSearching(false)
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setSearchError('Location services are not available on this device.')
      return
    }
    setSearching(true)
    setSearchError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        onChange(coords)
        setFlyTo({ center: [coords.lat, coords.lng], zoom: PIN_ZOOM })
        setSearching(false)
      },
      () => {
        setSearchError('Could not get your location.')
        setSearching(false)
      },
    )
  }

  const center: [number, number] = value ? [value.lat, value.lng] : WORLD_CENTER
  const zoom = value ? PIN_ZOOM : WORLD_ZOOM

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Location <span className="text-destructive">*</span>
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSearch()
              }
            }}
            placeholder="Search for a place or address"
            className="w-full rounded-xl border border-border bg-surface-muted pl-8 pr-3 py-2.5 text-sm outline-none transition-all duration-150 focus:border-primary focus:bg-surface focus:shadow-[0_0_0_3px_rgba(26,122,60,0.12)]"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching || !search.trim()}
          className="flex items-center justify-center rounded-xl border border-border bg-surface px-3 hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50"
        >
          {searching ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
        </button>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={searching}
          title="Use my current location"
          className="flex items-center justify-center rounded-xl border border-border bg-surface px-3 hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50"
        >
          <LocateFixed size={15} />
        </button>
      </div>

      {searchError && <p className="text-xs text-destructive">{searchError}</p>}

      <div className="rounded-xl overflow-hidden border border-border" style={{ height: 220 }}>
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          {flyTo && <Recenter center={flyTo.center} zoom={flyTo.zoom} />}
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              draggable
              eventHandlers={{
                dragend: (e: LeafletEvent) => {
                  const pos = (e.target as LeafletMarker).getLatLng()
                  onChange({ lat: pos.lat, lng: pos.lng })
                },
              }}
            />
          )}
        </MapContainer>
      </div>
      <p className="text-xs text-subtle">
        Search, use your location, or click the map to drop a pin. Drag the pin to fine-tune.
      </p>
    </div>
  )
}

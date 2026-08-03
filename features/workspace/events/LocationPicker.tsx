'use client'

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import type { LeafletEvent, Marker as LeafletMarker } from 'leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Search, Loader2, LocateFixed } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { geocodeAddress, reverseGeocode, searchAddresses, type AddressSuggestion } from '@/lib/utils/geocoding'

const SUGGESTION_DEBOUNCE_MS = 350
const MIN_QUERY_LENGTH = 3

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

  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [reverseGeocoding, setReverseGeocoding] = useState(false)
  const skipNextFetchRef = useRef(false)
  const valueRef = useRef(value)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false
      return
    }
    const query = search.trim()
    const delay = query.length < MIN_QUERY_LENGTH ? 0 : SUGGESTION_DEBOUNCE_MS
    const timeout = setTimeout(async () => {
      if (query.length < MIN_QUERY_LENGTH) {
        setSuggestions([])
        setSuggestionsOpen(false)
        return
      }
      setLoadingSuggestions(true)
      try {
        const bias = valueRef.current ?? undefined
        const results = await searchAddresses(query, 5, bias)
        setSuggestions(results)
        setSuggestionsOpen(results.length > 0)
        setHighlightedIndex(-1)
      } catch {
        // Silently ignore — the user can still press Enter/Search for the exact-match flow.
      } finally {
        setLoadingSuggestions(false)
      }
    }, delay)
    return () => clearTimeout(timeout)
  }, [search])

  function selectSuggestion(suggestion: AddressSuggestion) {
    skipNextFetchRef.current = true
    setSearch(suggestion.displayName)
    setSuggestions([])
    setSuggestionsOpen(false)
    setSearchError(null)
    onChange({ lat: suggestion.lat, lng: suggestion.lng })
    setFlyTo({ center: [suggestion.lat, suggestion.lng], zoom: PIN_ZOOM })
  }

  async function handlePick(coords: Coordinates) {
    onChange(coords)
    setSuggestionsOpen(false)
    setReverseGeocoding(true)
    try {
      const address = await reverseGeocode(coords.lat, coords.lng)
      skipNextFetchRef.current = true
      setSearch(address)
    } finally {
      setReverseGeocoding(false)
    }
  }

  async function handleSearch() {
    if (!search.trim() || searching) return
    if (suggestionsOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      selectSuggestion(suggestions[highlightedIndex])
      return
    }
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
      setSuggestionsOpen(false)
    } catch {
      setSearchError('Search failed. Please try again.')
    } finally {
      setSearching(false)
    }
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && suggestionsOpen) {
      e.preventDefault()
      setHighlightedIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp' && suggestionsOpen) {
      e.preventDefault()
      setHighlightedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      handleSearch()
    } else if (e.key === 'Escape') {
      setSuggestionsOpen(false)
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
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        onChange(coords)
        setFlyTo({ center: [coords.lat, coords.lng], zoom: PIN_ZOOM })
        try {
          const address = await reverseGeocode(coords.lat, coords.lng)
          skipNextFetchRef.current = true
          setSearch(address)
        } finally {
          setSearching(false)
        }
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
      <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Location <span className="text-destructive">*</span>
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onFocus={() => setSuggestionsOpen(suggestions.length > 0)}
            onBlur={() => setTimeout(() => setSuggestionsOpen(false), 150)}
            placeholder="Search for a place or address"
            autoComplete="off"
            className="pl-8"
          />
          {(loadingSuggestions || reverseGeocoding) && (
            <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-subtle" />
          )}
          {suggestionsOpen && suggestions.length > 0 && (
            <ul className="absolute z-[1000] mt-1 w-full max-h-56 overflow-auto rounded-xl border border-border bg-surface shadow-lg">
              {suggestions.map((suggestion, index) => (
                <li key={`${suggestion.lat}-${suggestion.lng}`}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      selectSuggestion(suggestion)
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`block w-full truncate px-3 py-2 text-left text-sm transition-colors duration-100 ${
                      index === highlightedIndex ? 'bg-surface-hover' : 'hover:bg-surface-hover'
                    }`}
                  >
                    {suggestion.displayName}
                  </button>
                </li>
              ))}
            </ul>
          )}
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

      {searchError && <p className="text-sm text-destructive">{searchError}</p>}

      <div className="rounded-xl overflow-hidden border border-border" style={{ height: 220 }}>
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={handlePick} />
          {flyTo && <Recenter center={flyTo.center} zoom={flyTo.zoom} />}
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              draggable
              eventHandlers={{
                dragend: (e: LeafletEvent) => {
                  const pos = (e.target as LeafletMarker).getLatLng()
                  handlePick({ lat: pos.lat, lng: pos.lng })
                },
              }}
            />
          )}
        </MapContainer>
      </div>
      <p className="text-sm text-subtle">
        Search, use your location, or click the map to drop a pin. Drag the pin to fine-tune.
      </p>
    </div>
  )
}

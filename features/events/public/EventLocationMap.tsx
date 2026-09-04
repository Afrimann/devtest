'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Bundlers can't resolve Leaflet's default marker image paths at build time —
// point the default icon at the CDN instead.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const PIN_ZOOM = 15

interface EventLocationMapProps {
  latitude: number
  longitude: number
  className?: string
  height?: number
}

function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom)
  }, [center, zoom, map])
  return null
}

/** Read-only Leaflet map with a fixed pin — used on the public event page. */
export default function EventLocationMap({
  latitude,
  longitude,
  className,
  height = 280,
}: EventLocationMapProps) {
  const center: [number, number] = [latitude, longitude]

  return (
    <div
      className={className ?? 'rounded-xl overflow-hidden border border-border'}
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={PIN_ZOOM}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
        dragging
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={center} zoom={PIN_ZOOM} />
        <Marker position={center} />
      </MapContainer>
    </div>
  )
}

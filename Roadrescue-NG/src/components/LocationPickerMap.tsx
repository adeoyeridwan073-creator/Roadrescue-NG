import { useEffect } from 'react'
import L from 'leaflet'
import { CircleMarker, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './location-picker-map.css'
import type { GpsCoordinates } from '../types'

const defaultCenter: GpsCoordinates = { latitude: 6.5244, longitude: 3.3792 }

const pinIcon = L.divIcon({
  className: 'location-picker-marker',
  html: '<span></span>',
  iconSize: [24, 32],
  iconAnchor: [12, 30],
})

function MapClickHandler({ onSelect }: { onSelect: (coordinates: GpsCoordinates) => void }) {
  useMapEvents({
    click(event) {
      onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng })
    },
  })

  return null
}

function MapCenter({ coordinates }: { coordinates: GpsCoordinates | null }) {
  const map = useMap()

  useEffect(() => {
    if (coordinates) {
      // No animation: Leaflet throws if the map is removed while it is still moving.
      map.setView([coordinates.latitude, coordinates.longitude], Math.max(map.getZoom(), 15), { animate: false })
    }
  }, [coordinates, map])

  return null
}

function LocationPickerMap({
  coordinates,
  onSelect,
}: {
  coordinates: GpsCoordinates | null
  onSelect: (coordinates: GpsCoordinates) => void
}) {
  const center = coordinates
    ? [coordinates.latitude, coordinates.longitude] as [number, number]
    : [defaultCenter.latitude, defaultCenter.longitude] as [number, number]

  return (
    <div className="location-picker-map-frame">
      <MapContainer center={center} zoom={coordinates ? 15 : 12} scrollWheelZoom zoomAnimation={false} className="location-picker-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onSelect={onSelect} />
        <MapCenter coordinates={coordinates} />
        {coordinates && (
          <>
            <CircleMarker
              center={[coordinates.latitude, coordinates.longitude]}
              pathOptions={{ color: '#ffffff', fillColor: '#e5484d', fillOpacity: 1, weight: 3 }}
              radius={8}
            />
            <Marker
              draggable
              eventHandlers={{
                dragend(event) {
                  const position = event.target.getLatLng()
                  onSelect({ latitude: position.lat, longitude: position.lng })
                },
              }}
              icon={pinIcon}
              position={[coordinates.latitude, coordinates.longitude]}
            />
          </>
        )}
      </MapContainer>
      <span className="location-picker-map-hint">
        {coordinates ? 'Tap map or drag pin to adjust' : 'Tap the map to drop a pin'}
      </span>
    </div>
  )
}

export default LocationPickerMap

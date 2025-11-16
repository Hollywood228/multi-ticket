import { useEffect, useRef } from 'react'
import { Card } from 'antd'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { MultimodalRoute } from '../types'
import odataService from '../services/odata'

const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

L.Marker.prototype.options.icon = DefaultIcon

interface RouteMapProps {
  route: MultimodalRoute
}

const RouteMap = ({ route }: RouteMapProps) => {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<L.Marker[]>([])
  const polylineRef = useRef<L.Polyline | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return


    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([55.7558, 37.6173], 4)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapRef.current)
    }

    const map = mapRef.current


    const loadRoute = async () => {
      const stops = await odataService.getStops()
      const routePoints: L.LatLng[] = []

    
      markersRef.current.forEach(marker => marker.remove())
      markersRef.current = []
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current)
      }

    
      for (const segment of route.segments) {
        const originStop = stops.find(s => s.Ref_Key === segment.originKey)
        const destStop = stops.find(s => s.Ref_Key === segment.destKey)

        if (originStop && originStop.Широта && originStop.Долгота) {
          const latlng = L.latLng(originStop.Широта, originStop.Долгота)
          routePoints.push(latlng)

          const marker = L.marker(latlng)
            .addTo(map)
            .bindPopup(
              `<strong>${originStop.Description}</strong><br/>${getTransportIcon(
                segment.transportType
              )} ${getTransportName(segment.transportType)}`
            )
          markersRef.current.push(marker)
        }

        if (destStop && destStop.Широта && destStop.Долгота) {
          const latlng = L.latLng(destStop.Широта, destStop.Долгота)
          if (!routePoints.some(p => p.lat === latlng.lat && p.lng === latlng.lng)) {
            routePoints.push(latlng)

            const marker = L.marker(latlng)
              .addTo(map)
              .bindPopup(
                `<strong>${destStop.Description}</strong><br/>${getTransportIcon(
                  segment.transportType
                )} ${getTransportName(segment.transportType)}`
              )
            markersRef.current.push(marker)
          }
        }
      }

 
      if (routePoints.length > 1) {
        polylineRef.current = L.polyline(routePoints, {
          color: '#667eea',
          weight: 4,
          opacity: 0.7,
        }).addTo(map)


        const bounds = L.latLngBounds(routePoints)
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    }

    loadRoute()

    return () => {
  
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [route])

  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'bus':
        return '🚌'
      case 'train':
        return '🚂'
      case 'plane':
        return '✈️'
      case 'ship':
        return '🚢'
      case 'taxi':
        return '🚕'
      default:
        return '📍'
    }
  }

  const getTransportName = (type: string) => {
    switch (type) {
      case 'bus':
        return 'Автобус'
      case 'train':
        return 'Поезд'
      case 'plane':
        return 'Самолет'
      case 'ship':
        return 'Речной'
      case 'taxi':
        return 'Такси'
      default:
        return 'Транспорт'
    }
  }

  return (
    <Card
      title="Карта маршрута"
      style={{
        borderRadius: '16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        border: 'none',
        marginTop: '16px',
      }}
    >
      <div
        ref={mapContainerRef}
        style={{
          height: '400px',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      />
    </Card>
  )
}

export default RouteMap

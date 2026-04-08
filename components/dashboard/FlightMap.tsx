'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { FlightPosition } from '@/lib/types'
import { Maximize2 } from 'lucide-react'
import Link from 'next/link'

// ─── Install: npm install mapbox-gl @types/mapbox-gl
// Set NEXT_PUBLIC_MAPBOX_TOKEN in your .env.local

interface FlightMapProps {
  initialPositions: FlightPosition[]
}

// Simple arc GeoJSON between two lat/lng points
function makeArcGeoJSON(positions: FlightPosition[]) {
  const features = positions
    .filter(p => p.origin_lat && p.origin_lng && p.dest_lat && p.dest_lng)
    .map(p => ({
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        // Interpolate a curved arc
        coordinates: interpolateArc(
          [p.origin_lng!, p.origin_lat!],
          [p.dest_lng!, p.dest_lat!],
          20
        ),
      },
      properties: { callsign: p.callsign },
    }))

  return { type: 'FeatureCollection' as const, features }
}

function interpolateArc(
  from: [number, number],
  to: [number, number],
  steps: number
): [number, number][] {
  const coords: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const lng = from[0] + (to[0] - from[0]) * t
    const lat = from[1] + (to[1] - from[1]) * t
    // Lift midpoint to create arc effect
    const lift = Math.sin(Math.PI * t) * 8
    coords.push([lng, lat + lift])
  }
  return coords
}

function makePointGeoJSON(positions: FlightPosition[]) {
  return {
    type: 'FeatureCollection' as const,
    features: positions.map(p => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [p.lng, p.lat] },
      properties: { callsign: p.callsign },
    })),
  }
}

export default function FlightMap({ initialPositions }: FlightMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const [positions, setPositions] = useState<FlightPosition[]>(initialPositions)
  const [loaded, setLoaded] = useState(false)

  // Init Mapbox
  useEffect(() => {
    if (!mapContainer.current) return
    // Dynamic import to avoid SSR issues
    import('mapbox-gl').then(({ default: mapboxgl }) => {
      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

      const map = new mapboxgl.Map({
        container: mapContainer.current!,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [-40, 30],
        zoom: 1.8,
        projection: 'globe' as any,
        attributionControl: false,
        logoPosition: 'bottom-left',
      })

      map.on('load', () => {
        // Globe atmosphere
        map.setFog({
          color: 'rgb(10, 10, 14)',
          'high-color': 'rgb(15, 15, 22)',
          'horizon-blend': 0.04,
        })

        // Arc lines source
        map.addSource('arcs', {
          type: 'geojson',
          data: makeArcGeoJSON(initialPositions),
        })
        map.addLayer({
          id: 'arcs-layer',
          type: 'line',
          source: 'arcs',
          paint: {
            'line-color': '#c9a96e',
            'line-width': 1,
            'line-opacity': 0.6,
          },
        })

        // Flight position dots source
        map.addSource('flights', {
          type: 'geojson',
          data: makePointGeoJSON(initialPositions),
        })
        map.addLayer({
          id: 'flights-dots',
          type: 'circle',
          source: 'flights',
          paint: {
            'circle-radius': 3,
            'circle-color': '#c9a96e',
            'circle-opacity': 0.9,
            'circle-stroke-width': 1,
            'circle-stroke-color': 'rgba(201,169,110,0.3)',
          },
        })

        // Glow layer
        map.addLayer({
          id: 'flights-glow',
          type: 'circle',
          source: 'flights',
          paint: {
            'circle-radius': 8,
            'circle-color': '#c9a96e',
            'circle-opacity': 0.15,
            'circle-blur': 1,
          },
        })

        setLoaded(true)
        mapRef.current = map
      })
    })

    return () => { mapRef.current?.remove() }
  }, []) // eslint-disable-line

  // Update map sources when positions change
  useEffect(() => {
    if (!loaded || !mapRef.current) return
    const map = mapRef.current

    ;(map.getSource('arcs') as mapboxgl.GeoJSONSource)?.setData(makeArcGeoJSON(positions))
    ;(map.getSource('flights') as mapboxgl.GeoJSONSource)?.setData(makePointGeoJSON(positions))
  }, [positions, loaded])

  // Supabase Realtime: live position updates
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('flight_positions:live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'flight_positions' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setPositions(prev => [...prev, payload.new as FlightPosition])
          } else if (payload.eventType === 'UPDATE') {
            setPositions(prev =>
              prev.map(p => p.id === payload.new.id ? payload.new as FlightPosition : p)
            )
          } else if (payload.eventType === 'DELETE') {
            setPositions(prev => prev.filter(p => p.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <div className="card overflow-hidden flex flex-col" style={{ minHeight: '300px' }}>
      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="label">Flight Map</span>
            <span className="live-dot" />
          </div>
          <p className="text-xs text-white/30 mt-1">Live view of global activity</p>
        </div>
        <Link href="/map" className="text-white/25 hover:text-white/60 transition-colors">
          <Maximize2 size={14} />
        </Link>
      </div>

      {/* Map container */}
      <div className="flex-1 relative" style={{ minHeight: '220px' }}>
        <div ref={mapContainer} className="absolute inset-0" />

        {/* City labels overlay — decorative like the mockup */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            { label: 'NEW YORK',    top: '18%', left: '28%' },
            { label: 'LOS ANGELES', top: '30%', left: '10%' },
            { label: 'MIAMI',       top: '55%', left: '24%' },
            { label: 'NICE',        top: '25%', left: '51%' },
            { label: 'SINGAPORE',   top: '58%', left: '78%' },
          ].map(({ label, top, left }) => (
            <span
              key={label}
              className="absolute text-[8px] tracking-[0.14em] text-white/30 font-medium uppercase"
              style={{ top, left }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <Link
        href="/map"
        className="flex items-center justify-center gap-2 m-3 py-2.5 rounded-xl
                   bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.06]
                   text-xs text-white/50 hover:text-white/80 tracking-wide transition-all"
      >
        View Full Map
        <Maximize2 size={11} />
      </Link>
    </div>
  )
}

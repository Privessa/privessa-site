'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Trip } from '@/lib/types'
import { formatDeparture } from '@/lib/types'
import Link from 'next/link'

interface UpcomingTripProps {
  initialTrip: Trip | null
  userId: string
}

export default function UpcomingTrip({ initialTrip, userId }: UpcomingTripProps) {
  const [trip, setTrip] = useState<Trip | null>(initialTrip)

  useEffect(() => {
    const supabase = createClient()

    // Subscribe to realtime changes on THIS user's upcoming trips
    const channel = supabase
      .channel(`trips:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'trips',
          filter: `user_id=eq.${userId}`,
        },
        async (payload) => {
          if (payload.eventType === 'DELETE') {
            setTrip(null)
            return
          }
          // Re-fetch with aircraft join when a trip is inserted/updated
          const { data } = await supabase
            .from('trips')
            .select('*, aircraft(*)')
            .eq('user_id', userId)
            .in('status', ['confirmed', 'pending'])
            .gte('departs_at', new Date().toISOString())
            .order('departs_at', { ascending: true })
            .limit(1)
            .single()

          if (data) setTrip(data as Trip)
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId])

  if (!trip) return <EmptyTripCard />

  return (
    <div className="card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pb-4">
        <span className="label">Upcoming Trip</span>
        <span className="status-confirmed">
          {trip.status}
        </span>
      </div>

      {/* Route */}
      <div className="px-5">
        <div className="flex items-center gap-2 text-3xl font-light tracking-tight">
          <span>{trip.origin}</span>
          <ArrowRight size={20} className="text-white/30" />
          <span>{trip.destination}</span>
        </div>
        <p className="text-xs text-white/40 mt-1.5 tracking-wide">
          {formatDeparture(trip.departs_at)}
        </p>
      </div>

      {/* Aircraft info */}
      <div className="px-5 mt-5 space-y-3">
        {trip.aircraft && (
          <>
            <div>
              <p className="label">Aircraft</p>
              <p className="text-sm font-medium mt-1">{trip.aircraft.name}</p>
            </div>
            <div>
              <p className="label">Tail</p>
              <p className="text-sm font-medium mt-1">{trip.aircraft.tail_number}</p>
            </div>
          </>
        )}
      </div>

      {/* Aircraft image — placeholder dark area */}
      <div className="flex-1 mt-5 mx-3 rounded-xl overflow-hidden relative min-h-[140px] bg-white/[0.03]">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {/* Replace with actual aircraft photo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white/10 text-xs tracking-widest uppercase">Aircraft Photo</span>
        </div>
      </div>

      {/* CTA */}
      <Link
        href={`/trips/${trip.id}`}
        className="btn-primary mx-3 mb-3 mt-3"
      >
        View Details
        <ChevronRight size={14} className="text-white/40" />
      </Link>
    </div>
  )
}

function EmptyTripCard() {
  return (
    <div className="card flex flex-col h-full items-center justify-center p-8 text-center gap-3">
      <p className="label">Upcoming Trip</p>
      <p className="text-white/30 text-sm">No upcoming flights</p>
      <Link href="/search" className="btn-primary mt-2">
        Book a flight
        <ChevronRight size={14} />
      </Link>
    </div>
  )
}

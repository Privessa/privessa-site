'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Opportunity } from '@/lib/types'
import { formatCurrency, formatDeparture } from '@/lib/types'
import Image from 'next/image'
import Link from 'next/link'

interface OpportunitiesProps {
  initialOpportunities: Opportunity[]
}

export default function Opportunities({ initialOpportunities }: OpportunitiesProps) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities)
  const [newId, setNewId] = useState<string | null>(null) // track newly added for animation

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('opportunities:live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'opportunities' },
        async (payload) => {
          // Fetch with aircraft join
          const { data } = await supabase
            .from('opportunities')
            .select('*, aircraft(*)')
            .eq('id', payload.new.id)
            .single()

          if (data) {
            setNewId(data.id)
            setOpportunities(prev => [data as Opportunity, ...prev].slice(0, 5))
            setTimeout(() => setNewId(null), 2000)
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'opportunities' },
        (payload) => {
          setOpportunities(prev =>
            prev.map(o => o.id === payload.new.id ? { ...o, ...payload.new } as Opportunity : o)
          )
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'opportunities' },
        (payload) => {
          setOpportunities(prev => prev.filter(o => o.id !== payload.old.id))
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <div className="card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="label">Opportunities for You</span>
            <span className="live-dot" title="Live" />
          </div>
          <p className="text-xs text-white/30 mt-1.5">
            Curated empty leg flights, selected for you.
          </p>
        </div>
        <Link href="/opportunities" className="text-[11px] text-white/40 hover:text-white/70 transition-colors tracking-wide">
          View all
        </Link>
      </div>

      {/* List */}
      <div className="flex flex-col divide-y divide-white/[0.05] flex-1">
        {opportunities.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-white/25 text-sm p-8">
            No opportunities right now
          </div>
        ) : (
          opportunities.map((opp) => (
            <OpportunityRow
              key={opp.id}
              opportunity={opp}
              isNew={opp.id === newId}
            />
          ))
        )}
      </div>
    </div>
  )
}

function OpportunityRow({ opportunity: opp, isNew }: { opportunity: Opportunity; isNew: boolean }) {
  return (
    <div
      className={`flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.03] transition-all duration-300
        ${isNew ? 'bg-emerald-400/5 animate-fade-in' : ''}`}
    >
      {/* Destination thumbnail */}
      <div className="w-14 h-12 rounded-lg overflow-hidden bg-white/[0.05] flex-shrink-0 relative">
        {opp.image_url && (
          <Image
            src={opp.image_url}
            alt={opp.destination}
            fill
            className="object-cover"
            sizes="56px"
          />
        )}
      </div>

      {/* Route + time */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-sm font-medium">
          <span>{opp.origin}</span>
          <ArrowRight size={12} className="text-white/30" />
          <span>{opp.destination}</span>
        </div>
        {opp.dest_full && (
          <p className="text-[11px] text-white/35 mt-0.5">{opp.dest_full}</p>
        )}
        <p className="text-[10px] text-white/30 mt-0.5 tracking-wide">
          {formatDeparture(opp.departs_at)}
        </p>
      </div>

      {/* Aircraft badge */}
      {opp.aircraft && (
        <span className="text-[9px] tracking-[0.08em] text-white/30 uppercase font-medium hidden sm:block">
          {opp.aircraft.name.split(' ').pop()}
        </span>
      )}

      {/* Price + actions */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <div className="flex items-center gap-1">
          <button className="w-5 h-5 flex items-center justify-center rounded border border-white/10 hover:border-white/30 transition-colors">
            <Plus size={10} className="text-white/40" />
          </button>
          <ChevronRight size={14} className="text-white/25" />
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">{formatCurrency(opp.price_usd)}</p>
          <p className="text-[9px] text-white/30 tracking-wide">EST. PRICE</p>
        </div>
      </div>
    </div>
  )
}

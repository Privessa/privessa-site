'use client'

import { useEffect, useState } from 'react'
import { BarChart2, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { UserCredits } from '@/lib/types'
import { formatCurrency } from '@/lib/types'
import Link from 'next/link'

interface BalanceProps {
  initialCredits: UserCredits | null
  userId: string
}

export default function Balance({ initialCredits, userId }: BalanceProps) {
  const [credits, setCredits] = useState<UserCredits | null>(initialCredits)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`credits:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_credits',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setCredits(payload.new as UserCredits)
          // Flash animation when balance updates
          setFlash(true)
          setTimeout(() => setFlash(false), 600)
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId])

  const balance = credits?.balance_usd ?? 0

  return (
    <div className="card flex flex-col h-full p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <span className="label">Privessa Balance</span>
        <BarChart2 size={16} className="text-white/20" />
      </div>

      {/* Balance amount */}
      <div className={`transition-colors duration-300 ${flash ? 'text-emerald-300' : 'text-white'}`}>
        <p
          className="text-4xl font-light tracking-tight"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {formatCurrency(balance)}
        </p>
        <p className="label mt-1.5">Available Credit</p>
      </div>

      {/* Description */}
      <p className="text-sm text-white/35 font-light leading-relaxed mt-5">
        Earn more with every flight. Redeem toward future travel, upgrades, and experiences.
      </p>

      {/* Decorative arc line (mirrors the design) */}
      <div className="flex-1 relative overflow-hidden mt-4">
        <svg
          className="absolute bottom-0 right-0 w-full h-24 opacity-20"
          viewBox="0 0 200 80"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M -20 80 Q 80 -20 220 40"
            stroke="url(#goldGrad)"
            strokeWidth="1.5"
            fill="none"
          />
          <defs>
            <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c9a96e" stopOpacity="0" />
              <stop offset="50%" stopColor="#c9a96e" stopOpacity="1" />
              <stop offset="100%" stopColor="#c9a96e" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* CTA */}
      <Link href="/account/credits" className="btn-primary mt-4">
        View Activity
        <ChevronRight size={14} className="text-white/40" />
      </Link>
    </div>
  )
}

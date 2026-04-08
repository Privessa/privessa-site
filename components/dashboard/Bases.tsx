'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { UserBase } from '@/lib/types'
import Image from 'next/image'
import Link from 'next/link'

interface BasesProps {
  initialBases: UserBase[]
  userId: string
}

export default function Bases({ initialBases, userId }: BasesProps) {
  const [bases, setBases] = useState<UserBase[]>(initialBases)

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`bases:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_bases', filter: `user_id=eq.${userId}` },
        async () => {
          // Re-fetch on any change
          const { data } = await supabase
            .from('user_bases')
            .select('*')
            .eq('user_id', userId)
            .order('is_primary', { ascending: false })
            .order('added_at', { ascending: true })
          if (data) setBases(data as UserBase[])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId])

  return (
    <div className="card flex flex-col h-full p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="label">Your Bases</span>
        <Link href="/account/bases" className="text-[11px] text-white/40 hover:text-white/70 transition-colors">
          Manage
        </Link>
      </div>

      {/* Base list */}
      <div className="flex flex-col gap-3 flex-1">
        {bases.map((base) => (
          <div key={base.id} className="flex items-center gap-3">
            <div className="w-14 h-12 rounded-lg overflow-hidden bg-white/[0.05] flex-shrink-0 relative">
              {base.image_url ? (
                <Image src={base.image_url} alt={base.city} fill className="object-cover" sizes="56px" />
              ) : (
                <div className="w-full h-full bg-white/[0.04]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              {base.is_primary && (
                <p className="label text-[9px] mb-0.5">Primary</p>
              )}
              <p className="text-sm font-medium truncate">
                {base.city}{base.state ? `, ${base.state}` : ''}
              </p>
              <p className="text-[11px] text-white/30 mt-0.5">
                {base.is_primary
                  ? 'Used to surface relevant opportunities'
                  : `Added ${new Date(base.added_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`}
              </p>
            </div>
          </div>
        ))}

        {bases.length === 0 && (
          <p className="text-white/25 text-sm">No bases added yet</p>
        )}
      </div>

      {/* Add base */}
      <button className="btn-primary mt-4">
        <Plus size={14} />
        Add Base
      </button>
    </div>
  )
}

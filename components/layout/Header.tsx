'use client'

import { Bell, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import type { Profile } from '@/lib/types'

interface HeaderProps {
  profile: Profile | null
}

export default function Header({ profile }: HeaderProps) {
  const firstName = profile?.full_name?.split(' ')[0]?.toUpperCase() ?? 'GUEST'

  return (
    <header className="absolute top-0 right-0 z-40 flex items-center gap-3 p-5">
      {/* Notification bell */}
      <button className="relative w-9 h-9 flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08] transition-colors">
        <Bell size={16} strokeWidth={1.5} className="text-white/70" />
        {/* Unread dot */}
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-[#0a0a0a]" />
      </button>

      {/* User pill */}
      <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08] transition-colors">
        <div className="w-7 h-7 rounded-full overflow-hidden bg-white/10 flex-shrink-0">
          {profile?.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={profile.full_name ?? 'User'}
              width={28}
              height={28}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[10px] font-semibold text-white/60">
              {firstName[0]}
            </div>
          )}
        </div>
        <div className="flex flex-col items-start">
          <span className="text-[9px] text-white/40 leading-none tracking-wide">Welcome back.</span>
          <span className="text-[11px] font-semibold tracking-[0.1em] text-white leading-tight mt-0.5">
            {firstName}
          </span>
        </div>
        <ChevronDown size={12} className="text-white/40 ml-0.5" />
      </button>
    </header>
  )
}

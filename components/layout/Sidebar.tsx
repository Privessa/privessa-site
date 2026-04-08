'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Map, MessageSquare, User, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/',        icon: Home,          label: 'Home' },
  { href: '/trips',   icon: Map,           label: 'Trips' },
  { href: '/chat',    icon: MessageSquare, label: 'Chat' },
  { href: '/account', icon: User,          label: 'Account' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-[88px] bg-[#0d0d0d] border-r border-white/[0.06] flex flex-col items-center py-6 z-50">
      {/* Logo */}
      <Link href="/" className="mb-8 flex flex-col items-center gap-1 group">
        {/* Privessa wing mark — inline SVG */}
        <svg width="32" height="18" viewBox="0 0 32 18" fill="none" className="opacity-80 group-hover:opacity-100 transition-opacity">
          <path d="M16 16 L1 2 L7 6 L16 14 L25 6 L31 2 Z" fill="none" stroke="rgba(201,169,110,0.8)" strokeWidth="1.2" strokeLinejoin="round"/>
        </svg>
        <span className="text-[9px] tracking-[0.22em] text-white/50 font-light uppercase mt-0.5">
          Privessa
        </span>
      </Link>

      {/* Nav */}
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1.5 w-full py-3 px-2 rounded-xl transition-all duration-150
                ${active
                  ? 'bg-white/[0.08] text-white'
                  : 'text-white/35 hover:text-white/70 hover:bg-white/[0.04]'
                }`}
            >
              <Icon size={20} strokeWidth={1.5} />
              <span className="text-[9px] tracking-[0.08em] uppercase font-medium">{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        className="flex flex-col items-center gap-1.5 w-full py-3 px-2 rounded-xl
                   text-white/25 hover:text-white/60 hover:bg-white/[0.04]
                   transition-all duration-150"
      >
        <LogOut size={18} strokeWidth={1.5} />
        <span className="text-[9px] tracking-[0.08em] uppercase font-medium">Sign Out</span>
      </button>
    </aside>
  )
}

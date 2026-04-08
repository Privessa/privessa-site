'use client'

import { useState } from 'react'
import { ArrowRight, Plane } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function HeroSection() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <section className="relative w-full" style={{ height: '380px' }}>
      {/* Background image — replace src with your actual hero image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/hero-bg.jpg')" }}
      />
      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-[#0a0a0a]" />
      {/* Left edge fade (for sidebar) */}
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0a0a0a] to-transparent" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end px-10 pb-10">
        <p className="label text-white/50 mb-3 tracking-[0.2em]">ACCESS. ELEVATED.</p>
        <h1 className="text-4xl font-light leading-[1.15] tracking-tight text-white mb-3">
          The world is<br />yours to move.
        </h1>
        <p className="text-sm text-white/50 font-light mb-8">
          Private aviation. Reimagined around you.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex items-center max-w-xl">
          <div className="flex-1 flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/[0.12] rounded-2xl px-5 py-4">
            <Plane size={18} className="text-white/40 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Where are you flying?"
              className="flex-1 bg-transparent text-white placeholder:text-white/35 text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            className="ml-3 w-11 h-11 flex items-center justify-center rounded-full bg-white text-black hover:bg-white/90 transition-colors flex-shrink-0"
          >
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="text-[11px] text-white/30 mt-3 ml-1">
          Tell us your destination and preferences. We'll handle the rest.
        </p>
      </div>
    </section>
  )
}

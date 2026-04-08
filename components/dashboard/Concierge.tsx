import { MessageSquare, ChevronRight } from 'lucide-react'
import Link from 'next/link'

// Static card — concierge team info doesn't need realtime
export default function Concierge() {
  const team = [
    { name: 'James',   initials: 'JR' },
    { name: 'Sarah',   initials: 'SM' },
    { name: 'Michael', initials: 'MT' },
    { name: 'Elena',   initials: 'EK' },
  ]

  return (
    <div className="card flex flex-col h-full p-5">
      {/* Header */}
      <span className="label mb-4">Concierge at Your Service</span>

      {/* Description */}
      <p className="text-sm text-white/50 font-light leading-relaxed">
        Our team is available 24/7 to craft the perfect journey.
      </p>

      {/* Team avatars */}
      <div className="flex -space-x-2 mt-5">
        {team.map((member) => (
          <div
            key={member.name}
            title={member.name}
            className="w-10 h-10 rounded-full bg-white/[0.08] border-2 border-[#111111]
                       flex items-center justify-center text-[10px] font-semibold text-white/50
                       hover:z-10 hover:scale-105 transition-transform cursor-default"
          >
            {member.initials}
          </div>
        ))}
      </div>

      {/* Availability indicator */}
      <div className="flex items-center gap-2 mt-4">
        <span className="live-dot" />
        <span className="text-xs text-white/30">Team online now</span>
      </div>

      <div className="flex-1" />

      {/* CTA */}
      <Link
        href="/chat"
        className="flex items-center justify-between w-full mt-5 py-3 px-4
                   bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08]
                   rounded-xl transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <MessageSquare size={15} className="text-white/50" />
          <span className="text-sm text-white/70 tracking-wide">Message Concierge</span>
        </div>
        <ChevronRight size={14} className="text-white/30" />
      </Link>
    </div>
  )
}

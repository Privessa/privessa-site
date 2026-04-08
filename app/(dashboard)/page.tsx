export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#07090d] text-white">
      <div className="flex min-h-screen">
        <aside className="w-28 border-r border-white/10 bg-black/40 p-6 flex flex-col justify-between">
          <div>
            <div className="text-sm tracking-[0.35em] text-white/80">PRIVESSA</div>
            <div className="mt-16 space-y-8 text-white/60 text-sm">
              <div className="text-white">Home</div>
              <div>Trips</div>
              <div>Chat</div>
              <div>Account</div>
            </div>
          </div>
          <div className="text-white/40 text-xs">Sign Out</div>
        </aside>

        <section className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
                <div className="p-10 lg:p-14">
                  <p className="text-white/50 tracking-[0.3em] text-xs uppercase">
                    Access. Elevated.
                  </p>

                  <h1 className="mt-6 text-5xl lg:text-7xl leading-[1.02] font-semibold text-[#f3e7d7] max-w-2xl">
                    The world is yours to move.
                  </h1>

                  <p className="mt-5 text-white/60 text-lg max-w-xl">
                    Private aviation. Reimagined around you.
                  </p>

                  <div className="mt-10 max-w-2xl">
                    <div className="flex items-center justify-between rounded-full border border-white/10 bg-black/40 px-6 py-5">
                      <span className="text-white/70 text-xl">Where are you flying?</span>
                      <button className="h-12 w-12 rounded-full bg-[#c7af8a] text-black text-xl">
                        →
                      </button>
                    </div>
                    <p className="mt-4 text-center text-white/35 text-sm">
                      Tell us your destination and preferences. We’ll handle the rest.
                    </p>
                  </div>
                </div>

                <div className="min-h-[320px] lg:min-h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_45%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.00))]" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 min-h-[280px]">
                <p className="text-white/50 text-sm uppercase tracking-[0.2em]">Upcoming Trip</p>
                <div className="mt-6 text-4xl text-[#f3e7d7]">NYC → MIA</div>
                <p className="mt-2 text-white/60">Tomorrow · 9:00 AM EST</p>
                <div className="mt-10 text-white/40 text-sm">Aircraft</div>
                <div className="text-white/80 mt-1">Gulfstream G650</div>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 min-h-[280px]">
                <div className="flex items-center justify-between">
                  <p className="text-white/50 text-sm uppercase tracking-[0.2em]">Opportunities For You</p>
                  <span className="text-white/40 text-sm">View all</span>
                </div>
                <div className="mt-6 space-y-4 text-white/80">
                  <div className="flex justify-between"><span>MIA → TEB</span><span>$8,900</span></div>
                  <div className="flex justify-between"><span>NCE → LON</span><span>$7,200</span></div>
                  <div className="flex justify-between"><span>ASP → LAX</span><span>$9,600</span></div>
                </div>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 min-h-[280px]">
                <p className="text-white/50 text-sm uppercase tracking-[0.2em]">Privessa Balance</p>
                <div className="mt-10 text-5xl text-[#f3e7d7]">$12,400</div>
                <p className="mt-3 text-white/60">Available credit</p>
                <button className="mt-10 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/80">
                  View Activity
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
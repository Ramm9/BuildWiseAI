import { ArrowRight, Layers } from 'lucide-react'
import { HeroWidgets } from './HeroWidgets'

const TEAM_AVATARS = [
  { initials: 'MR', bg: 'bg-[#215DE9] text-white' },
  { initials: 'EK', bg: 'bg-[#63D2A1] text-emerald-950' },
  { initials: 'DL', bg: 'bg-[#18213B] text-white' },
  { initials: 'AS', bg: 'bg-[#FECE0A] text-amber-950' },
]

export function HeroSection() {
  return (
    <section className="pb-14 pt-7 sm:pb-16 sm:pt-9 lg:pb-20 lg:pt-11">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Left Hero Text Content */}
          <div className="lg:col-span-6">
            {/* Small Introductory Badge */}
            <div className="surface-aurora inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-medium text-[#215DE9]">
              <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
              Intelligent Construction Platform
            </div>

            {/* Dominant Reference-Scaled Headline */}
            <h1 className="mt-5 text-[clamp(2.4rem,6.6vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#18213B] md:text-[clamp(2.8rem,5.4vw,3.25rem)] lg:text-[clamp(3.35rem,4.6vw,4.15rem)] xl:text-[clamp(4.15rem,4.7vw,4.55rem)]">
              Construction{' '}
              <span
                className="mx-0.5 inline-flex h-10 w-10 -translate-y-1.5 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#4389F5] to-[#215DE9] text-white shadow-[0_8px_20px_rgba(67,137,245,0.28)] sm:h-12 sm:w-12 xl:h-13 xl:w-13"
                aria-hidden="true"
              >
                <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>{' '}
              projects that{' '}
              <span className="bg-gradient-to-r from-[#4389F5] to-[#6A9BF2] bg-clip-text text-transparent">
                move forward.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-[1.6] text-[#64748B] sm:text-[17px]">
              Unify construction planning, project coordination, and daily site
              operations so your entire team can work more efficiently.
            </p>

            {/* Small Avatar Group */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex -space-x-2" aria-hidden="true">
                {TEAM_AVATARS.map((member) => (
                  <span
                    key={member.initials}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/90 text-[11px] font-semibold shadow-xs ${member.bg}`}
                  >
                    {member.initials}
                  </span>
                ))}
              </div>
              <p className="text-sm font-medium text-[#18213B]">
                One workspace for your entire construction team.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="/register"
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#215DE9] to-[#4389F5] py-2.5 pl-5 pr-3 text-sm font-medium text-white shadow-[0_10px_24px_rgba(33,93,233,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(33,93,233,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
              >
                <span>Get Started</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
              <a
                href="#platform"
                className="glass-panel glass-panel-hover inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-medium text-[#18213B] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
              >
                Explore Platform
              </a>
            </div>
          </div>

          {/* Right Overlapping Image-Based Dashboard Composition */}
          <div className="lg:col-span-6">
            <HeroWidgets />
          </div>
        </div>
      </div>
    </section>
  )
}

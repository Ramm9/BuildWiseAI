import { ArrowLeft, CalendarCheck2, ShieldAlert, Wallet } from 'lucide-react'
import { BuildWiseLogo } from '../landing/BuildWiseLogo'

const HIGHLIGHTS = [
  {
    icon: CalendarCheck2,
    title: 'Milestones & Site Progress',
    description: 'Track field tasks, daily site logs, and crew schedules.',
    badgeClass: 'bg-[#215DE9]/10 text-[#215DE9]',
  },
  {
    icon: Wallet,
    title: 'Budget & Inventory Control',
    description: 'Monitor planned costs, expenses, and site materials.',
    badgeClass: 'bg-[#63D2A1]/20 text-emerald-800',
  },
  {
    icon: ShieldAlert,
    title: 'AI Risk & Document Intelligence',
    description: 'Ask contract questions and spot schedule risks early.',
    badgeClass: 'bg-[#FECE0A]/25 text-amber-900',
  },
]

const TEAM_AVATARS = [
  { initials: 'MR', bg: 'bg-[#215DE9] text-white' },
  { initials: 'EK', bg: 'bg-[#63D2A1] text-emerald-950' },
  { initials: 'DL', bg: 'bg-[#18213B] text-white' },
  { initials: 'AS', bg: 'bg-[#FECE0A] text-amber-950' },
]

export function AuthBrandingPanel() {
  return (
    <aside className="surface-aurora relative hidden min-h-screen w-full overflow-hidden rounded-none border-y-0 border-l-0 border-r border-white/90 px-10 py-8 lg:flex xl:px-14 xl:py-10">
      {/* Soft pastel aurora glows matching the landing page */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#A9DFFF]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-12 h-72 w-72 rounded-full bg-[#D9C8FF]/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex h-full w-full max-w-lg flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-4">
            <BuildWiseLogo />
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/85 bg-white/75 px-3 py-1.5 text-xs font-medium text-[#64748B] shadow-xs transition-colors hover:bg-white hover:text-[#18213B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </a>
          </div>

          <div className="mt-10 xl:mt-12">
            <span className="glass-panel inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-medium text-[#215DE9]">
              <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
              Intelligent Construction Workspace
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-[1.14] tracking-[-0.02em] text-[#18213B] xl:text-4xl">
              Build smarter from blueprint to{' '}
              <span className="bg-gradient-to-r from-[#215DE9] to-[#6A9BF2] bg-clip-text text-transparent">
                handover.
              </span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#64748B] xl:text-base">
              Bring construction planning, budgets, materials, daily site logs,
              and AI-powered project insights together in one connected
              platform.
            </p>
          </div>
        </div>

        {/* Frosted glass capability summary card */}
        <div className="mt-8 space-y-5">
          <div className="glass-panel rounded-[16px] p-5 xl:p-6">
            <div className="space-y-4">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.badgeClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#18213B]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2" aria-hidden="true">
              {TEAM_AVATARS.map((member) => (
                <span
                  key={member.initials}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold shadow-xs ${member.bg}`}
                >
                  {member.initials}
                </span>
              ))}
            </div>
            <p className="text-xs font-medium text-[#18213B]">
              One workspace for your entire construction team.
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

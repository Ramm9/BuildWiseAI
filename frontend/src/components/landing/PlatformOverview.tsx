import { Layers, ShieldCheck, Users } from 'lucide-react'
import { Reveal } from './Reveal'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

const PILLARS = [
  {
    icon: Layers,
    title: 'Unified Operations',
    description:
      'Connect schedules, budgets, materials, and field logs in one structured workspace without scattered spreadsheets.',
    backDetail:
      'Replace fragmented files with shared project timelines, cost trackers, and daily site logs accessible across every role.',
    accent: 'bg-[#215DE9]/10 text-[#215DE9]',
  },
  {
    icon: Users,
    title: 'Field-to-Office Alignment',
    description:
      'Keep project managers, site engineers, and contractors synchronized with real-time task updates and clear ownership.',
    backDetail:
      'Assign field checklists, track milestone sign-offs, and keep office leadership updated without manual status meetings.',
    accent: 'bg-[#63D2A1]/20 text-emerald-800',
  },
  {
    icon: ShieldCheck,
    title: 'Proactive Risk Awareness',
    description:
      'Surface schedule bottlenecks, cost variances, and contract clauses early with built-in AI intelligence.',
    backDetail:
      'Receive early warnings on critical-path slips, material shortages, and budget overruns before they impact handover.',
    accent: 'bg-[#FECE0A]/25 text-amber-900',
  },
]

export function PlatformOverview() {
  return (
    <section id="platform" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="surface-card-elevated rounded-[18px] p-8 sm:p-12">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-lg bg-[#F0F4FF] px-3.5 py-1 text-xs font-semibold text-[#215DE9]">
                Platform Overview
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
                Everything Your Construction Project Needs.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#64748B]">
                BuildWise AI replaces disconnected tools with a single
                intelligent platform designed for modern construction teams to
                plan work, control costs, track site progress, and act on data.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PILLARS.map((pillar, index) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.title}
                    className="h-[235px] sm:h-[225px] md:h-[268px] lg:h-[235px]"
                  >
                    <TiltedCard
                      captionText={pillar.title}
                      containerHeight="100%"
                      containerWidth="100%"
                      imageHeight="100%"
                      imageWidth="100%"
                      rotateAmplitude={10}
                      scaleOnHover={1.03}
                      glare={0.45}
                      shadow={0.42}
                      radius={15}
                      floating={false}
                      intro={true}
                      introDelay={index * 90}
                      showTooltip={false}
                      className="tilted-card--glass"
                      backContent={
                        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white/95 via-[#F7F9FF]/95 to-[#F0F4FF]/95 p-6 text-left">
                          <div>
                            <span className="inline-flex rounded-md bg-[#215DE9]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                              Platform Pillar
                            </span>
                            <h3 className="mt-3 text-lg font-semibold text-[#18213B]">
                              {pillar.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                              {pillar.backDetail}
                            </p>
                          </div>
                          <p className="text-xs font-medium text-[#215DE9]">
                            Click to flip back
                          </p>
                        </div>
                      }
                    >
                      <TiltedCardLayer depth={12}>
                        <div className="flex h-full flex-col justify-between p-6 text-left">
                          <div>
                            <div
                              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${pillar.accent}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-[#18213B]">
                              {pillar.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                              {pillar.description}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-[#215DE9]/80">
                            Click card for details
                          </span>
                        </div>
                      </TiltedCardLayer>
                    </TiltedCard>
                  </div>
                )
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

import { ClipboardList, FolderPlus, Lightbulb } from 'lucide-react'
import { Reveal } from './Reveal'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

const STEPS = [
  {
    step: '01',
    icon: FolderPlus,
    title: 'Create Your Project',
    description:
      'Set up project scope, milestones, budgets, and team roles in minutes with structured templates.',
    backDetail:
      'Define project phases, assign site leads, import cost budgets, and upload baseline drawings.',
  },
  {
    step: '02',
    icon: ClipboardList,
    title: 'Manage Daily Operations',
    description:
      'Coordinate field tasks, log site progress, track materials, and centralize project documents.',
    backDetail:
      'Keep daily crew logs, material deliveries, safety checks, and RFIs synchronized in real time.',
  },
  {
    step: '03',
    icon: Lightbulb,
    title: 'Get Intelligent Insights',
    description:
      'Review AI-generated risk summaries, document answers, and predictive schedule or cost alerts.',
    backDetail:
      'Ask natural-language questions across project documents and act early on schedule or budget alerts.',
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="glass-panel inline-flex rounded-lg px-3.5 py-1 text-xs font-semibold text-[#215DE9]">
              Workflow
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
              How BuildWise AI Works
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Go from project kickoff to intelligent oversight in three
              connected steps.
            </p>
          </div>
        </Reveal>

        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          {/* Desktop connector line */}
          <div
            className="pointer-events-none absolute left-16 right-16 top-14 z-0 hidden h-0.5 bg-gradient-to-r from-[#215DE9]/20 via-[#63D2A1]/40 to-[#215DE9]/20 md:block"
            aria-hidden="true"
          />

          {STEPS.map((item, index) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="relative z-10 h-[235px] sm:h-[225px] md:h-[265px] lg:h-[235px]"
              >
                <TiltedCard
                  captionText={item.title}
                  containerHeight="100%"
                  containerWidth="100%"
                  imageHeight="100%"
                  imageWidth="100%"
                  rotateAmplitude={10}
                  scaleOnHover={1.03}
                  glare={0.45}
                  shadow={0.42}
                  radius={16}
                  floating={false}
                  intro={true}
                  introDelay={index * 100}
                  showTooltip={false}
                  className="tilted-card--glass"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white/95 via-[#F7F9FF]/95 to-[#F0F4FF]/95 p-7 text-left">
                      <div>
                        <span className="text-xs font-semibold text-[#215DE9]">
                          Step {item.step}
                        </span>
                        <h3 className="mt-2 text-lg font-semibold text-[#18213B]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                          {item.backDetail}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#215DE9]">
                        Click to flip back
                      </p>
                    </div>
                  }
                >
                  <TiltedCardLayer depth={12}>
                    <div className="flex h-full flex-col justify-between p-7 text-left">
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#215DE9] text-white shadow-sm shadow-[#215DE9]/25">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="text-sm font-semibold text-[#215DE9]/75">
                            Step {item.step}
                          </span>
                        </div>
                        <h3 className="mt-5 text-lg font-semibold text-[#18213B]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </TiltedCardLayer>
                </TiltedCard>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

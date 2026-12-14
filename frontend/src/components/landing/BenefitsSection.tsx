import { CheckCircle2 } from 'lucide-react'
import { Reveal } from './Reveal'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

const BENEFITS = [
  {
    title: 'Better project visibility',
    description:
      'See real-time progress across every active construction site, milestone, and deliverable in one view.',
    backDetail:
      'Live executive dashboards summarize progress percentages, overdue tasks, and site activity.',
  },
  {
    title: 'Organized construction teams',
    description:
      'Clarify daily responsibilities across site engineers, supervisors, and subcontractors.',
    backDetail:
      'Keep accountability clear with role-based assignments and structured field check-ins.',
  },
  {
    title: 'Easier budget monitoring',
    description:
      'Compare planned allocations with live expenses to catch cost overruns before they escalate.',
    backDetail:
      'Spot variance trends across labor, materials, and equipment before budgets drift.',
  },
  {
    title: 'Improved inventory tracking',
    description:
      'Keep material quantities, deliveries, and site usage accurate across every phase.',
    backDetail:
      'Avoid idle crews by monitoring reorder alerts and site-level inventory allocations.',
  },
  {
    title: 'Centralized document access',
    description:
      'Store drawings, contracts, permits, and safety manuals in one searchable repository.',
    backDetail:
      'Find current revisions and query uploaded manuals instantly with AI search.',
  },
  {
    title: 'Better awareness of potential risks',
    description:
      'Use AI-powered summaries and predictive signals to address schedule or safety risks early.',
    backDetail:
      'Turn daily field logs and historical trends into clear risk summaries for project leads.',
  },
]

export function BenefitsSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-lg bg-[#63D2A1]/20 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              Why BuildWise AI
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
              Clarity from Groundbreaking to Handover
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, index) => (
            <div
              key={benefit.title}
              className="h-[164px] sm:h-[160px] lg:h-[158px]"
            >
              <TiltedCard
                captionText={benefit.title}
                containerHeight="100%"
                containerWidth="100%"
                imageHeight="100%"
                imageWidth="100%"
                rotateAmplitude={9}
                scaleOnHover={1.03}
                glare={0.42}
                shadow={0.38}
                radius={14}
                floating={false}
                intro={true}
                introDelay={index * 65}
                showTooltip={false}
                className="tilted-card--glass"
                backContent={
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white/95 via-[#F7F9FF]/95 to-[#F0F4FF]/95 p-5 text-left">
                    <div>
                      <h3 className="text-sm font-semibold text-[#18213B]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                        {benefit.backDetail}
                      </p>
                    </div>
                    <p className="text-[11px] font-medium text-[#215DE9]">
                      Click to flip back
                    </p>
                  </div>
                }
              >
                <TiltedCardLayer depth={10}>
                  <div className="flex h-full items-start gap-3.5 p-5 text-left">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#63D2A1]" />
                    <div>
                      <h3 className="text-base font-semibold text-[#18213B]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </TiltedCardLayer>
              </TiltedCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import {
  Activity,
  BrainCircuit,
  CheckSquare,
  FolderKanban,
  Package,
  Wallet,
} from 'lucide-react'
import { Reveal } from './Reveal'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

const CORE_FEATURES = [
  {
    icon: FolderKanban,
    title: 'Project Management',
    description:
      'Organize active construction sites, timelines, phases, and key deliverables from a central project hub.',
    backDetail:
      'Track project status, schedules, assigned managers, and phase completion percentages across your portfolio.',
    iconBg: 'bg-[#215DE9]/10 text-[#215DE9]',
  },
  {
    icon: CheckSquare,
    title: 'Tasks and Milestones',
    description:
      'Assign field responsibilities, track dependencies, and keep critical-path milestones moving on schedule.',
    backDetail:
      'Monitor overdue tasks, prioritize upcoming inspections, and keep subcontractors accountable.',
    iconBg: 'bg-[#63D2A1]/20 text-emerald-800',
  },
  {
    icon: Wallet,
    title: 'Budget and Expenses',
    description:
      'Monitor planned budgets against actual site expenses, invoices, and change orders with clear visibility.',
    backDetail:
      'Compare forecasted vs. actual spend by cost code to catch margin erosion early.',
    iconBg: 'bg-[#FECE0A]/25 text-amber-900',
  },
  {
    icon: Package,
    title: 'Materials and Inventory',
    description:
      'Track material deliveries, stock levels, and site allocations to prevent costly procurement delays.',
    backDetail:
      'Maintain live stock thresholds for steel, concrete, timber, and MEP supplies on every site.',
    iconBg: 'bg-[#215DE9]/10 text-[#215DE9]',
  },
  {
    icon: Activity,
    title: 'Site Progress Tracking',
    description:
      'Log daily site activities, workforce attendance, inspection notes, and visual progress updates from the field.',
    backDetail:
      'Capture structured daily field reports, weather notes, and progress photos from mobile or desktop.',
    iconBg: 'bg-[#63D2A1]/20 text-emerald-800',
  },
  {
    icon: BrainCircuit,
    title: 'AI Project Intelligence',
    description:
      'Turn project documents, schedules, and site logs into clear answers, risk alerts, and executive summaries.',
    backDetail:
      'Use RAG document search, predictive ML, and vision analysis directly inside your project workflow.',
    iconBg: 'bg-[#F0F4FF] text-[#215DE9]',
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="glass-panel inline-flex rounded-lg px-3.5 py-1 text-xs font-semibold text-[#215DE9]">
              Core Capabilities
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
              Built for Every Stage of Construction
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Six integrated modules engineered to keep teams aligned, budgets
              controlled, and projects on track.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="h-[235px] sm:h-[230px] lg:h-[240px]"
              >
                <TiltedCard
                  captionText={feature.title}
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
                  introDelay={index * 70}
                  showTooltip={false}
                  className="tilted-card--glass"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white/95 via-[#F7F9FF]/95 to-[#F0F4FF]/95 p-6 text-left">
                      <div>
                        <span className="inline-flex rounded-md bg-[#215DE9]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                          Module Overview
                        </span>
                        <h3 className="mt-3 text-lg font-semibold text-[#18213B]">
                          {feature.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                          {feature.backDetail}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#215DE9]">
                        Click to flip back
                      </p>
                    </div>
                  }
                >
                  <TiltedCardLayer depth={12}>
                    <article className="flex h-full flex-col justify-between p-6 text-left">
                      <div>
                        <div
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.iconBg}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-5 text-lg font-semibold text-[#18213B]">
                          {feature.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                          {feature.description}
                        </p>
                      </div>
                    </article>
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

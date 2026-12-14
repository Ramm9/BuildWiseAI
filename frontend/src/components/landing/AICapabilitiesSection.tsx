import { Camera, FileSearch, LineChart, Sparkles } from 'lucide-react'
import { Reveal } from './Reveal'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

const AI_CARDS = [
  {
    icon: FileSearch,
    badge: 'RAG',
    title: 'AI Document Assistant',
    description:
      'Ask questions about construction contracts, technical documents, and safety manuals using uploaded documents as sources.',
    backDetail:
      'Grounded retrieval answers cite exact uploaded specifications, RFIs, and safety compliance clauses.',
    variantClass: 'tilted-card--glass text-[#18213B]',
    badgeClass: 'bg-[#215DE9]/10 text-[#215DE9]',
    iconClass: 'bg-[#215DE9] text-white',
    textClass: 'text-[#64748B]',
    isHighlighted: false,
  },
  {
    icon: LineChart,
    badge: 'Machine Learning',
    title: 'Project Predictions',
    description:
      'Estimate possible project delays and budget overruns using available historical information.',
    backDetail:
      'Compare schedule velocity and cost curves against past projects to highlight high-risk phases early.',
    variantClass: 'tilted-card--glass text-[#18213B]',
    badgeClass: 'bg-[#63D2A1]/20 text-emerald-800',
    iconClass: 'bg-[#63D2A1] text-emerald-950',
    textClass: 'text-[#64748B]',
    isHighlighted: false,
  },
  {
    icon: Camera,
    badge: 'Computer Vision',
    title: 'Site Image Analysis',
    description:
      'Analyze construction-site photographs to identify visible changes and assist with progress monitoring.',
    backDetail:
      'Organize timestamped site imagery and surface structural stage changes across zones automatically.',
    variantClass: 'tilted-card--glass text-[#18213B]',
    badgeClass: 'bg-[#FECE0A]/25 text-amber-900',
    iconClass: 'bg-[#FECE0A] text-amber-950',
    textClass: 'text-[#64748B]',
    isHighlighted: false,
  },
  {
    icon: Sparkles,
    badge: 'LLM',
    title: 'Project Intelligence',
    description: 'Generate project summaries and explain potential risks.',
    backDetail:
      'Synthesize daily logs, overdue milestones, and budget variances into clear executive briefs.',
    variantClass: 'tilted-card--aurora text-[#18213B]',
    badgeClass: 'bg-[#215DE9]/12 text-[#215DE9]',
    iconClass: 'bg-gradient-to-br from-[#215DE9] to-[#4389F5] text-white',
    textClass: 'text-[#64748B]',
    isHighlighted: true,
  },
]

export function AICapabilitiesSection() {
  return (
    <section id="ai-capabilities" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="glass-panel inline-flex rounded-lg px-3.5 py-1 text-xs font-semibold text-[#215DE9]">
              AI Capabilities
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
              Construction Management, Made Smarter with AI.
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Practical AI workflows purpose-built for construction documents,
              schedules, budgets, and field imagery.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {AI_CARDS.map((card, index) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="h-[235px] sm:h-[225px] md:h-[240px] lg:h-[225px]"
              >
                <TiltedCard
                  captionText={card.title}
                  containerHeight="100%"
                  containerWidth="100%"
                  imageHeight="100%"
                  imageWidth="100%"
                  rotateAmplitude={10}
                  scaleOnHover={1.03}
                  glare={0.48}
                  shadow={0.44}
                  radius={16}
                  floating={false}
                  intro={true}
                  introDelay={index * 85}
                  showTooltip={false}
                  className={card.variantClass}
                  backContent={
                    <div
                      className={`flex h-full w-full flex-col justify-between p-7 text-left text-[#18213B] ${
                        card.isHighlighted
                          ? 'bg-gradient-to-br from-[#F7F9FF]/95 via-[#F0F4FF]/95 to-[#D9C8FF]/45'
                          : 'bg-gradient-to-br from-white/95 via-[#F7F9FF]/95 to-[#F0F4FF]/95'
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${card.badgeClass}`}
                        >
                          {card.badge}
                        </span>
                        <h3 className="mt-4 text-xl font-semibold">
                          {card.title}
                        </h3>
                        <p
                          className={`mt-2 text-sm leading-relaxed ${card.textClass}`}
                        >
                          {card.backDetail}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#215DE9]">
                        Click to flip back
                      </p>
                    </div>
                  }
                >
                  <TiltedCardLayer depth={12}>
                    <article className="flex h-full flex-col justify-between p-7 text-left">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div
                            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${card.iconClass}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${card.badgeClass}`}
                          >
                            {card.badge}
                          </span>
                        </div>
                        <h3 className="mt-5 text-xl font-semibold">
                          {card.title}
                        </h3>
                        <p
                          className={`mt-2.5 text-sm leading-relaxed ${card.textClass}`}
                        >
                          {card.description}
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

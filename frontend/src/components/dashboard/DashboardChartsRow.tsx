import {
  ArrowUpRight,
  BarChart2,
  ChevronDown,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { memo, useCallback, useMemo, useState } from 'react'
import {
  BUDGET_OVERVIEW_BY_PERIOD,
  PROGRESS_SUMMARY_BY_PERIOD,
} from '../../mock/dashboardData'
import type { BudgetPoint, DashboardRoute } from '../../types/dashboard'

interface DashboardChartsRowProps {
  onSelectRoute: (route: DashboardRoute) => void
}

type ChartPeriod = 'Weekly' | 'Monthly'

const SVG_WIDTH = 360
const SVG_HEIGHT = 160

function buildSmoothCurve(
  points: BudgetPoint[],
  accessor: (p: BudgetPoint) => number,
  width: number,
  height: number,
) {
  const padX = 12
  const padY = 12
  const usableW = width - padX * 2
  const usableH = height - padY * 2
  const stepX = usableW / Math.max(1, points.length - 1)

  const coords = points.map((point, index) => ({
    x: padX + index * stepX,
    y: padY + usableH - (accessor(point) / 100) * usableH,
    value: accessor(point),
    label: point.label,
  }))

  let path = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1]
    const curr = coords[i]
    const cx = ((prev.x + curr.x) / 2).toFixed(1)
    path += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`
  }
  const area = `${path} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
  return { path, area, coords, stepX }
}

const ProjectProgressSummaryCard = memo(function ProjectProgressSummaryCard() {
  const [progressPeriod, setProgressPeriod] = useState<ChartPeriod>('Weekly')
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null)

  const progressBars = PROGRESS_SUMMARY_BY_PERIOD[progressPeriod]
  const activeBar =
    hoveredBarIndex !== null ? progressBars[hoveredBarIndex] : null

  return (
    <article className="surface-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
            <BarChart2 className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-[#18213B]">
            Project Progress Summary
          </h2>
        </div>

        <div className="relative">
          <select
            aria-label="Project progress period"
            value={progressPeriod}
            onChange={(e) => setProgressPeriod(e.target.value as ChartPeriod)}
            className="cursor-pointer appearance-none rounded-lg border border-[#E7ECF3] bg-white py-1 pl-2.5 pr-6 text-xs font-medium text-[#18213B] hover:border-[#AFC5FF] focus:border-[#215DE9] focus:outline-none"
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Fixed-height readout strip prevents layout-shift flickering on hover */}
      <div className="mt-3">
        <div className="mb-1.5 flex h-7 items-center justify-between rounded-lg bg-[#F7F9FF] px-2.5 text-[11px]">
          {activeBar ? (
            <>
              <span className="font-semibold text-[#18213B]">
                {activeBar.label}
              </span>
              <span className="text-[#64748B]">
                Done {activeBar.completed}% · Active {activeBar.inProgress}% ·
                Pending {activeBar.pending}%
              </span>
            </>
          ) : (
            <span className="text-[#64748B]">
              Hover a bar for phase breakdown
            </span>
          )}
        </div>

        <div className="flex h-[148px] items-end gap-2 border-b border-[#E7ECF3] pb-1 pt-2">
          <div className="flex h-full flex-col justify-between pr-1 text-[10px] text-[#94A3B8]">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
          </div>

          {/* Contiguous bar columns so mouse sweep never leaves gaps */}
          <div
            onMouseLeave={() => setHoveredBarIndex(null)}
            className="relative flex h-full flex-1 items-end justify-between"
          >
            <div
              className="pointer-events-none absolute inset-0 flex flex-col justify-between"
              aria-hidden="true"
            >
              <span className="border-t border-dashed border-[#E7ECF3]" />
              <span className="border-t border-dashed border-[#E7ECF3]" />
              <span className="border-t border-dashed border-[#E7ECF3]" />
              <span className="border-t border-dashed border-[#E7ECF3]" />
              <span />
            </div>

            {progressBars.map((bar, index) => {
              const total = Math.min(
                100,
                bar.completed + bar.inProgress + bar.pending,
              )
              const isHovered = hoveredBarIndex === index
              return (
                <button
                  key={bar.label}
                  type="button"
                  onMouseEnter={() => setHoveredBarIndex(index)}
                  onFocus={() => setHoveredBarIndex(index)}
                  onBlur={() => setHoveredBarIndex(null)}
                  aria-label={`${bar.label}: ${total}% activity`}
                  className="relative z-10 flex h-full flex-1 cursor-pointer flex-col items-center justify-end px-1 focus:outline-none"
                >
                  <div
                    className={`flex w-full max-w-[20px] flex-col overflow-hidden rounded-t-[6px] transition-opacity duration-150 ${
                      hoveredBarIndex !== null && !isHovered
                        ? 'opacity-55'
                        : 'opacity-100'
                    }`}
                    style={{ height: `${total}%` }}
                  >
                    <span
                      className="w-full bg-[#FECE0A]"
                      style={{ height: `${(bar.pending / total) * 100}%` }}
                    />
                    <span
                      className="w-full bg-[#63D2A1]"
                      style={{ height: `${(bar.inProgress / total) * 100}%` }}
                    />
                    <span
                      className="w-full bg-gradient-to-t from-[#215DE9] to-[#4389F5]"
                      style={{ height: `${(bar.completed / total) * 100}%` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-1.5 flex items-center justify-between pl-8 pr-1 text-[10px] font-medium text-[#64748B]">
          {progressBars.map((bar) => (
            <span key={bar.label} className="flex-1 text-center">
              {bar.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#215DE9]" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
          In Progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#FECE0A]" />
          Pending
        </span>
      </div>
    </article>
  )
})

const BudgetOverviewCard = memo(function BudgetOverviewCard() {
  const [budgetPeriod, setBudgetPeriod] = useState<ChartPeriod>('Weekly')
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(
    null,
  )

  const budgetPoints = BUDGET_OVERVIEW_BY_PERIOD[budgetPeriod]

  const { plannedCurve, actualCurve, materialsCurve } = useMemo(
    () => ({
      plannedCurve: buildSmoothCurve(
        budgetPoints,
        (p) => p.planned,
        SVG_WIDTH,
        SVG_HEIGHT,
      ),
      actualCurve: buildSmoothCurve(
        budgetPoints,
        (p) => p.actual,
        SVG_WIDTH,
        SVG_HEIGHT,
      ),
      materialsCurve: buildSmoothCurve(
        budgetPoints,
        (p) => p.materials,
        SVG_WIDTH,
        SVG_HEIGHT,
      ),
    }),
    [budgetPoints],
  )

  const activeBudgetPoint =
    hoveredPointIndex !== null ? budgetPoints[hoveredPointIndex] : null

  return (
    <article className="surface-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
            <TrendingUp className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-[#18213B]">
            Budget Overview
          </h2>
        </div>

        <div className="relative">
          <select
            aria-label="Budget overview period"
            value={budgetPeriod}
            onChange={(e) => setBudgetPeriod(e.target.value as ChartPeriod)}
            className="cursor-pointer appearance-none rounded-lg border border-[#E7ECF3] bg-white py-1 pl-2.5 pr-6 text-xs font-medium text-[#18213B] hover:border-[#AFC5FF] focus:border-[#215DE9] focus:outline-none"
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Fixed-height readout strip prevents layout-shift flickering on hover */}
      <div className="mt-3">
        <div className="mb-1.5 flex h-7 items-center justify-between rounded-lg bg-[#F7F9FF] px-2.5 text-[11px]">
          {activeBudgetPoint ? (
            <>
              <span className="font-semibold text-[#18213B]">
                {activeBudgetPoint.label}
              </span>
              <span className="text-[#64748B]">
                Planned ₹{activeBudgetPoint.planned}L · Actual ₹
                {activeBudgetPoint.actual}L · Materials ₹
                {activeBudgetPoint.materials}L
              </span>
            </>
          ) : (
            <span className="text-[#64748B]">
              Hover chart points to inspect spend
            </span>
          )}
        </div>

        <div className="flex items-stretch gap-1">
          <div className="flex flex-col justify-between py-2 pr-1 text-[10px] text-[#94A3B8]">
            <span>₹100L</span>
            <span>₹75L</span>
            <span>₹50L</span>
            <span>₹25L</span>
            <span>₹0</span>
          </div>

          <div className="flex-1">
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="h-[148px] w-full overflow-visible"
              onMouseLeave={() => setHoveredPointIndex(null)}
              role="img"
              aria-label="Budget planned versus actual expenditure chart"
            >
              <defs>
                <linearGradient
                  id="plannedAreaGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#215DE9" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#215DE9" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[12, 46, 80, 114, 148].map((y) => (
                <line
                  key={y}
                  x1="12"
                  y1={y}
                  x2={SVG_WIDTH - 12}
                  y2={y}
                  stroke="#E7ECF3"
                  strokeDasharray={y === 148 ? undefined : '3 3'}
                />
              ))}

              <path d={plannedCurve.area} fill="url(#plannedAreaGrad)" />
              <path
                d={plannedCurve.path}
                fill="none"
                stroke="#215DE9"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d={actualCurve.path}
                fill="none"
                stroke="#63D2A1"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d={materialsCurve.path}
                fill="none"
                stroke="#FECE0A"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Contiguous full-step hover bands prevent gap flickering */}
              {plannedCurve.coords.map((pt, index) => {
                const halfStep = plannedCurve.stepX / 2
                const rectX = Math.max(0, pt.x - halfStep)
                const rectWidth =
                  index === 0 || index === plannedCurve.coords.length - 1
                    ? halfStep + 12
                    : plannedCurve.stepX
                return (
                  <g key={pt.label}>
                    {hoveredPointIndex === index && (
                      <line
                        x1={pt.x}
                        y1={12}
                        x2={pt.x}
                        y2={148}
                        stroke="#AFC5FF"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredPointIndex === index ? 4.5 : 2.5}
                      fill="#FFFFFF"
                      stroke="#215DE9"
                      strokeWidth="2"
                    />
                    <rect
                      x={rectX}
                      y={0}
                      width={rectWidth}
                      height={SVG_HEIGHT}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPointIndex(index)}
                    />
                  </g>
                )
              })}
            </svg>

            <div className="mt-1 flex items-center justify-between px-2 text-[10px] font-medium text-[#64748B]">
              {budgetPoints.map((pt) => (
                <span key={pt.label}>{pt.label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#215DE9]" />
          Planned
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
          Actual Spend
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#FECE0A]" />
          Materials
        </span>
      </div>
    </article>
  )
})

interface AiProjectInsightsCardProps {
  onExploreInsights: () => void
}

const AiProjectInsightsCard = memo(function AiProjectInsightsCard({
  onExploreInsights,
}: AiProjectInsightsCardProps) {
  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-[15px] border border-[#E4E9F8] bg-gradient-to-br from-[#EAF4FF] via-[#F5F1FF] to-[#E9DDFF] p-5 shadow-[0_8px_24px_rgba(24,33,59,0.04)] lg:col-span-3">
      {/* Subtle geometric architectural layers decoration matching reference card */}
      <svg
        width="92"
        height="92"
        viewBox="0 0 92 92"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -right-2 opacity-90"
      >
        <rect
          x="30"
          y="42"
          width="54"
          height="18"
          rx="6"
          transform="rotate(-14 30 42)"
          fill="url(#aiPrism1)"
        />
        <rect
          x="24"
          y="60"
          width="58"
          height="18"
          rx="6"
          transform="rotate(-14 24 60)"
          fill="url(#aiPrism2)"
        />
        <circle cx="70" cy="24" r="10" fill="#A9DFFF" fillOpacity="0.6" />
        <defs>
          <linearGradient id="aiPrism1" x1="30" y1="42" x2="84" y2="60">
            <stop stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#C5B5FF" />
          </linearGradient>
          <linearGradient id="aiPrism2" x1="24" y1="60" x2="82" y2="78">
            <stop stopColor="#215DE9" />
            <stop offset="1" stopColor="#AFC5FF" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[#215DE9] shadow-2xs">
          <Sparkles className="h-3.5 w-3.5 text-[#215DE9]" />
          AI Project Insights
        </span>

        <h2 className="mt-4 text-xl font-bold leading-snug tracking-tight text-[#18213B]">
          Stay ahead of construction risks.
        </h2>

        <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
          Get intelligent insights about project progress, upcoming delays and
          budget concerns.
        </p>
      </div>

      <div className="relative mt-6">
        <button
          type="button"
          onClick={onExploreInsights}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#215DE9] transition-colors hover:text-[#1A4BC4] focus:outline-none focus-visible:underline"
        >
          <span>Explore Insights</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
})

export const DashboardChartsRow = memo(function DashboardChartsRow({
  onSelectRoute,
}: DashboardChartsRowProps) {
  const handleExploreInsights = useCallback(() => {
    onSelectRoute('/app/ai-assistant')
  }, [onSelectRoute])

  return (
    <section
      aria-label="Project progress, budget overview, and AI insights"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      <ProjectProgressSummaryCard />
      <BudgetOverviewCard />
      <AiProjectInsightsCard onExploreInsights={handleExploreInsights} />
    </section>
  )
})

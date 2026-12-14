import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import type { Expense } from '../../types/budget'
import type { Project } from '../../types/project'
import { formatInrCompact, formatInrExact } from '../projects/projectStatusStyles'
import {
  BUDGET_HEALTH_BADGE_CLASS,
  BUDGET_HEALTH_BAR_CLASS,
  buildCategoryDistribution,
  buildMonthlyExpenseSeries,
  buildProjectBudgetBreakdown,
  calculateProjectBudgetMetrics,
} from './budgetMath'

interface BudgetAnalyticsGridProps {
  projects: Project[]
  expenses: Expense[]
  totalAllocated: number
}

const LINE_SVG_W = 420
const LINE_SVG_H = 164

function buildLineCoords(
  values: number[],
  maxVal: number,
  width: number,
  height: number,
) {
  const padX = 18
  const padY = 14
  const usableW = width - padX * 2
  const usableH = height - padY * 2
  const safeMax = Math.max(1, maxVal)
  const stepX = values.length > 1 ? usableW / (values.length - 1) : 0

  const coords = values.map((val, idx) => ({
    x: values.length === 1 ? width / 2 : padX + idx * stepX,
    y: padY + usableH - (Math.max(0, val) / safeMax) * usableH,
    value: val,
  }))

  if (coords.length === 0) return { line: '', area: '', coords: [] }
  if (coords.length === 1) {
    return {
      line: `M ${coords[0].x - 16} ${coords[0].y.toFixed(1)} L ${coords[0].x + 16} ${coords[0].y.toFixed(1)}`,
      area: '',
      coords,
    }
  }

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1]
    const curr = coords[i]
    const cx = ((prev.x + curr.x) / 2).toFixed(1)
    line += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`
  }
  const bottomY = (height - padY).toFixed(1)
  const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${bottomY} L ${coords[0].x.toFixed(1)} ${bottomY} Z`
  return { line, area, coords }
}

const CategoryDonutCard = memo(function CategoryDonutCard({
  expenses,
  title = 'Expense Category Distribution',
  subtitle = 'Share of recorded spend across cost heads',
}: {
  expenses: Expense[]
  title?: string
  subtitle?: string
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const categories = useMemo(
    () => buildCategoryDistribution(expenses),
    [expenses],
  )

  const totalAmount = useMemo(
    () => categories.reduce((sum, item) => sum + item.amount, 0),
    [categories],
  )

  const radius = 52
  const circumference = 2 * Math.PI * radius
  const segments = useMemo(() => {
    let offsetAccum = 0
    return categories.map((item) => {
      const fraction = totalAmount > 0 ? item.amount / totalAmount : 0
      const length = fraction * circumference
      const dashOffset = -offsetAccum
      offsetAccum += length
      return {
        ...item,
        dashArray: `${length.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: dashOffset.toFixed(2),
      }
    })
  }, [categories, totalAmount, circumference])

  const activeCategory =
    hoveredIndex !== null ? segments[hoveredIndex] ?? null : null

  return (
    <article className="surface-card flex flex-col justify-between p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
            <PieChartIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#18213B]">{title}</h3>
            <p className="text-[11px] text-[#64748B]">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Fixed-height hover readout */}
      <div className="mt-3 flex h-7 items-center justify-between rounded-lg bg-[#F7F9FF] px-2.5 text-[11px]">
        {activeCategory ? (
          <>
            <span className="font-semibold text-[#18213B]">
              {activeCategory.category}
            </span>
            <span className="text-[#64748B]">
              {formatInrExact(activeCategory.amount)} ·{' '}
              {activeCategory.percentage.toFixed(1)}% ({activeCategory.count}{' '}
              {activeCategory.count === 1 ? 'item' : 'items'})
            </span>
          </>
        ) : (
          <span className="text-[#64748B]">
            Hover a category segment for exact share
          </span>
        )}
      </div>

      {categories.length === 0 ? (
        <div className="flex h-44 items-center justify-center text-xs text-[#64748B]">
          No expenses recorded yet.
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <div className="flex justify-center sm:col-span-5">
            <svg
              width="142"
              height="142"
              viewBox="0 0 142 142"
              role="img"
              aria-label="Expense category distribution donut chart"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <circle
                cx="71"
                cy="71"
                r={radius}
                fill="none"
                stroke="#F0F4FF"
                strokeWidth="18"
              />
              <g transform="rotate(-90 71 71)">
                {segments.map((seg, idx) => (
                  <circle
                    key={seg.category}
                    cx="71"
                    cy="71"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredIndex === idx ? 21 : 18}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredIndex(idx)}
                  />
                ))}
              </g>
              <text
                x="71"
                y="67"
                textAnchor="middle"
                className="fill-[#64748B] text-[10px] font-medium"
              >
                {activeCategory ? activeCategory.category.slice(0, 12) : 'Total'}
              </text>
              <text
                x="71"
                y="84"
                textAnchor="middle"
                className="fill-[#18213B] text-[13px] font-bold"
              >
                {formatInrCompact(
                  activeCategory ? activeCategory.amount : totalAmount,
                )}
              </text>
            </svg>
          </div>

          <div className="space-y-1.5 sm:col-span-7">
            {segments.slice(0, 6).map((seg, idx) => (
              <div
                key={seg.category}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-[11px] transition-colors ${
                  hoveredIndex === idx ? 'bg-[#F0F4FF]' : 'hover:bg-[#F7F9FF]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate font-medium text-[#18213B]">
                    {seg.category}
                  </span>
                </div>
                <span className="ml-2 shrink-0 font-semibold text-[#18213B]">
                  {seg.percentage.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  )
})

export const BudgetAnalyticsGrid = memo(function BudgetAnalyticsGrid({
  projects,
  expenses,
  totalAllocated,
}: BudgetAnalyticsGridProps) {
  const [hoveredProjectIdx, setHoveredProjectIdx] = useState<number | null>(
    null,
  )
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null)

  const breakdown = useMemo(
    () => buildProjectBudgetBreakdown(projects, expenses),
    [projects, expenses],
  )
  const monthlySeries = useMemo(
    () => buildMonthlyExpenseSeries(expenses, totalAllocated),
    [expenses, totalAllocated],
  )

  const maxProjectAmount = useMemo(() => {
    let maxVal = 1
    for (const row of breakdown) {
      maxVal = Math.max(maxVal, row.allocated, row.spent)
    }
    return maxVal
  }, [breakdown])

  const maxMonthlyVal = useMemo(() => {
    let maxVal = 1
    for (const pt of monthlySeries) {
      maxVal = Math.max(
        maxVal,
        pt.actualSpent,
        pt.paidSpent,
        pt.plannedBaseline,
      )
    }
    return maxVal
  }, [monthlySeries])

  const lineGeometry = useMemo(() => {
    const actualCoords = buildLineCoords(
      monthlySeries.map((pt) => pt.actualSpent),
      maxMonthlyVal,
      LINE_SVG_W,
      LINE_SVG_H,
    )
    const paidCoords = buildLineCoords(
      monthlySeries.map((pt) => pt.paidSpent),
      maxMonthlyVal,
      LINE_SVG_W,
      LINE_SVG_H,
    )
    const plannedCoords = buildLineCoords(
      monthlySeries.map((pt) => pt.plannedBaseline),
      maxMonthlyVal,
      LINE_SVG_W,
      LINE_SVG_H,
    )
    return { actualCoords, paidCoords, plannedCoords }
  }, [monthlySeries, maxMonthlyVal])

  const hoveredProject =
    hoveredProjectIdx !== null ? breakdown[hoveredProjectIdx] ?? null : null
  const hoveredMonth =
    hoveredMonthIdx !== null ? monthlySeries[hoveredMonthIdx] ?? null : null

  return (
    <section
      aria-label="Budget analytics charts"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      {/* 1. Planned Budget vs Actual Spending */}
      <article className="surface-card flex flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-[#18213B]">
                Planned Budget vs Actual Spending
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Allocated project cap compared against recorded expenses
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex h-7 items-center justify-between rounded-lg bg-[#F7F9FF] px-2.5 text-[11px]">
          {hoveredProject ? (
            <>
              <span className="truncate font-semibold text-[#18213B]">
                {hoveredProject.project.name}
              </span>
              <span className="shrink-0 text-[#64748B]">
                Plan {formatInrCompact(hoveredProject.allocated)} · Spent{' '}
                {formatInrCompact(hoveredProject.spent)}
              </span>
            </>
          ) : (
            <span className="text-[#64748B]">
              Hover a project bar to inspect variance
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2.5">
          {breakdown.slice(0, 7).map((row, idx) => {
            const allocatedWidth = (row.allocated / maxProjectAmount) * 100
            const spentWidth = (row.spent / maxProjectAmount) * 100
            const spentColor =
              row.status === 'Over Budget'
                ? 'bg-red-500'
                : row.status === 'Near Limit'
                  ? 'bg-[#FECE0A]'
                  : 'bg-[#63D2A1]'

            return (
              <div
                key={row.project.id}
                onMouseEnter={() => setHoveredProjectIdx(idx)}
                onMouseLeave={() => setHoveredProjectIdx(null)}
                className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-[#F7F9FF]"
              >
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="truncate font-medium text-[#18213B]">
                    {row.project.name}
                  </span>
                  <span className="ml-2 shrink-0 text-[#64748B]">
                    {formatInrCompact(row.spent)} /{' '}
                    {formatInrCompact(row.allocated)}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                    <div
                      className="h-full rounded-full bg-[#215DE9]"
                      style={{ width: `${Math.max(2, allocatedWidth)}%` }}
                    />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F9FF]">
                    <div
                      className={`h-full rounded-full ${spentColor}`}
                      style={{ width: `${Math.max(2, spentWidth)}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[#E7ECF3] pt-2.5 text-[11px] text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#215DE9]" />
            Allocated Budget
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
            Actual (Within Budget)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FECE0A]" />
            Near Limit (≥85%)
          </span>
        </div>
      </article>

      {/* 2. Monthly Expense Trends */}
      <article className="surface-card flex flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-[#18213B]">
                Monthly Expense Trends
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Monthly recorded outflows vs settled payments & monthly pace
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex h-7 items-center justify-between rounded-lg bg-[#F7F9FF] px-2.5 text-[11px]">
          {hoveredMonth ? (
            <>
              <span className="font-semibold text-[#18213B]">
                {hoveredMonth.label}
              </span>
              <span className="text-[#64748B]">
                Total {formatInrCompact(hoveredMonth.actualSpent)} · Paid{' '}
                {formatInrCompact(hoveredMonth.paidSpent)} · Baseline{' '}
                {formatInrCompact(hoveredMonth.plannedBaseline)}
              </span>
            </>
          ) : (
            <span className="text-[#64748B]">
              Hover points for monthly expenditure breakdown
            </span>
          )}
        </div>

        {monthlySeries.length === 0 ? (
          <div className="flex h-44 items-center justify-center text-xs text-[#64748B]">
            No monthly expense data available.
          </div>
        ) : (
          <div className="mt-3">
            <div className="flex items-stretch gap-2">
              <div className="flex flex-col justify-between py-2 text-[10px] text-[#94A3B8]">
                <span>{formatInrCompact(maxMonthlyVal)}</span>
                <span>{formatInrCompact(Math.round(maxMonthlyVal * 0.5))}</span>
                <span>₹0</span>
              </div>

              <div className="flex-1">
                <svg
                  viewBox={`0 0 ${LINE_SVG_W} ${LINE_SVG_H}`}
                  className="h-[164px] w-full overflow-visible"
                  role="img"
                  aria-label="Monthly expense trend line chart"
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                >
                  <defs>
                    <linearGradient
                      id="budgetMonthlyGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#215DE9" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#215DE9" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[14, 82, 150].map((y) => (
                    <line
                      key={y}
                      x1="18"
                      y1={y}
                      x2={LINE_SVG_W - 18}
                      y2={y}
                      stroke="#E7ECF3"
                      strokeDasharray={y === 150 ? undefined : '3 3'}
                    />
                  ))}

                  {lineGeometry.actualCoords.area && (
                    <path
                      d={lineGeometry.actualCoords.area}
                      fill="url(#budgetMonthlyGrad)"
                    />
                  )}
                  <path
                    d={lineGeometry.plannedCoords.line}
                    fill="none"
                    stroke="#FECE0A"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  <path
                    d={lineGeometry.actualCoords.line}
                    fill="none"
                    stroke="#215DE9"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d={lineGeometry.paidCoords.line}
                    fill="none"
                    stroke="#63D2A1"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {lineGeometry.actualCoords.coords.map((pt, idx) => (
                    <g key={monthlySeries[idx].monthKey}>
                      {hoveredMonthIdx === idx && (
                        <line
                          x1={pt.x}
                          y1="14"
                          x2={pt.x}
                          y2="150"
                          stroke="#AFC5FF"
                          strokeDasharray="2 2"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredMonthIdx === idx ? 5 : 3.5}
                        fill="#FFFFFF"
                        stroke="#215DE9"
                        strokeWidth="2"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="14"
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredMonthIdx(idx)}
                      />
                    </g>
                  ))}
                </svg>

                <div className="mt-1 flex justify-between px-2 text-[10px] text-[#64748B]">
                  {monthlySeries.map((pt) => (
                    <span key={pt.monthKey}>{pt.label}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[#E7ECF3] pt-2.5 text-[11px] text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#215DE9]" />
            Total Expenses
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
            Paid Outflow
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FECE0A]" />
            Monthly Pace Baseline
          </span>
        </div>
      </article>

      {/* 3. Project-wise Budget Utilization */}
      <article className="surface-card flex flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#18213B]">
              Project-wise Budget Utilization
            </h3>
            <p className="text-[11px] text-[#64748B]">
              Share of allocated budget already committed per project
            </p>
          </div>
        </div>

        <div className="mt-3.5 space-y-3">
          {breakdown.map((row) => (
            <div key={row.project.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#18213B]">
                  {row.project.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#18213B]">
                    {row.utilizationPct.toFixed(1)}%
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${BUDGET_HEALTH_BADGE_CLASS[row.status]}`}
                  >
                    {row.status}
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                <div
                  className={`h-full rounded-full ${BUDGET_HEALTH_BAR_CLASS[row.status]}`}
                  style={{
                    width: `${Math.min(100, Math.max(2, row.utilizationPct))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* 4. Expense Category Distribution */}
      <CategoryDonutCard expenses={expenses} />
    </section>
  )
})

export const ProjectBudgetCharts = memo(function ProjectBudgetCharts({
  project,
  expenses,
}: {
  project: Project
  expenses: Expense[]
}) {
  const metrics = calculateProjectBudgetMetrics(
    project.estimatedBudget,
    expenses,
  )
  const monthlySeries = useMemo(
    () => buildMonthlyExpenseSeries(expenses, project.estimatedBudget),
    [expenses, project.estimatedBudget],
  )

  const maxAmount = Math.max(1, metrics.allocated, metrics.spent)
  const allocatedWidth = (metrics.allocated / maxAmount) * 100
  const spentWidth = (metrics.spent / maxAmount) * 100
  const maxMonthSpend = useMemo(
    () => Math.max(1, ...monthlySeries.map((item) => item.actualSpent)),
    [monthlySeries],
  )

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Project Planned vs Actual */}
      <article className="surface-card flex flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#18213B]">
                Planned vs Actual Spending
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Budget utilization and monthly outlay pace for {project.name}
              </p>
            </div>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${BUDGET_HEALTH_BADGE_CLASS[metrics.status]}`}
            >
              {metrics.status}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[#64748B]">
                  Allocated Budget
                </span>
                <span className="font-semibold text-[#18213B]">
                  {formatInrExact(metrics.allocated)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                <div
                  className="h-full rounded-full bg-[#215DE9]"
                  style={{ width: `${allocatedWidth}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[#64748B]">
                  Actual Amount Spent ({metrics.utilizationPct.toFixed(1)}%)
                </span>
                <span className="font-semibold text-[#18213B]">
                  {formatInrExact(metrics.spent)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                <div
                  className={`h-full rounded-full ${BUDGET_HEALTH_BAR_CLASS[metrics.status]}`}
                  style={{ width: `${Math.min(100, spentWidth)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Monthly bars for this project */}
        <div className="mt-5 border-t border-[#E7ECF3] pt-3.5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            Monthly Project Spend
          </p>
          {monthlySeries.length === 0 ? (
            <p className="text-xs text-[#64748B]">
              No expenses recorded yet for this project.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {monthlySeries.map((pt) => (
                <div
                  key={pt.monthKey}
                  className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-2.5"
                >
                  <span className="text-[11px] font-medium text-[#64748B]">
                    {pt.label}
                  </span>
                  <p className="mt-1 text-xs font-semibold text-[#18213B]">
                    {formatInrCompact(pt.actualSpent)}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#215DE9]"
                      style={{
                        width: `${Math.max(8, (pt.actualSpent / maxMonthSpend) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Project Expense Category Distribution */}
      <CategoryDonutCard
        expenses={expenses}
        title="Project Cost Category Split"
        subtitle={`Spend composition across ${expenses.length} recorded expense${expenses.length === 1 ? '' : 's'}`}
      />
    </div>
  )
})

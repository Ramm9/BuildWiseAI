import { ChevronDown } from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import type { KpiStat } from '../../types/dashboard'

interface DashboardKpiRowProps {
  stats: KpiStat[]
}

const PERIOD_OPTIONS = ['All sites', 'This month', 'This quarter'] as const

function buildSparklinePath(points: number[], width: number, height: number) {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = Math.max(1, max - min)
  const stepX = width / Math.max(1, points.length - 1)

  const coords = points.map((value, index) => ({
    x: index * stepX,
    y: height - 4 - ((value - min) / range) * (height - 10),
  }))

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1]
    const curr = coords[i]
    const cx = ((prev.x + curr.x) / 2).toFixed(1)
    d += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`
  }
  return { d, last: coords[coords.length - 1] }
}

export const DashboardKpiRow = memo(function DashboardKpiRow({
  stats,
}: DashboardKpiRowProps) {
  const [selectedPeriods, setSelectedPeriods] = useState<
    Record<string, string>
  >({})

  const sparklines = useMemo(
    () =>
      stats.map((stat) => ({
        id: stat.id,
        ...buildSparklinePath(stat.sparkline, 86, 30),
      })),
    [stats],
  )

  return (
    <section
      aria-label="Key project metrics"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat, index) => {
        const spark = sparklines[index]
        const periodValue = selectedPeriods[stat.id] ?? stat.periodLabel

        return (
          <article
            key={stat.id}
            className={`rounded-[14px] border p-4 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(24,33,59,0.05)] ${
              stat.highlighted
                ? 'border-[#DDE5F7] bg-gradient-to-br from-[#EDF5FF] via-[#F7F9FF] to-[#F3EAFF]'
                : 'border-[#E7ECF3] bg-white shadow-[0_2px_10px_rgba(24,33,59,0.025)]'
            }`}
          >
            <p className="text-xs font-medium text-[#64748B]">{stat.title}</p>

            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#18213B] xl:text-[26px]">
                  {stat.value}
                </p>
                <div className="mt-1 inline-flex items-center gap-1">
                  <select
                    aria-label={`${stat.title} timeframe`}
                    value={periodValue}
                    onChange={(e) =>
                      setSelectedPeriods((prev) => ({
                        ...prev,
                        [stat.id]: e.target.value,
                      }))
                    }
                    className="cursor-pointer appearance-none bg-transparent pr-1 text-[11px] font-medium text-[#64748B] focus:outline-none"
                  >
                    {!PERIOD_OPTIONS.includes(
                      periodValue as (typeof PERIOD_OPTIONS)[number],
                    ) && <option value={periodValue}>{periodValue}</option>}
                    {PERIOD_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none h-3 w-3 text-[#64748B]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="mb-0.5 text-[10px] font-semibold text-[#18213B]">
                  {stat.delta}
                </span>
                <svg
                  width="86"
                  height="30"
                  viewBox="0 0 86 30"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d={spark.d}
                    stroke={stat.strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={spark.last.x}
                    cy={spark.last.y}
                    r="3"
                    fill="#FFFFFF"
                    stroke={stat.strokeColor}
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
})

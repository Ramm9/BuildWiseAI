import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react'
import { memo, useMemo, useState } from 'react'

export interface DonutSliceItem {
  id: string
  label: string
  count: number
  percentage: number
  color: string
  valueLabel?: string
}

export const ReportDonutChart = memo(function ReportDonutChart({
  title,
  subtitle,
  centerLabel,
  centerValue,
  slices,
  emptyMessage = 'No records match the current filters.',
}: {
  title: string
  subtitle: string
  centerLabel: string
  centerValue: string
  slices: DonutSliceItem[]
  emptyMessage?: string
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const totalCount = useMemo(
    () => slices.reduce((sum, item) => sum + item.count, 0),
    [slices],
  )

  const radius = 66
  const circumference = 2 * Math.PI * radius
  const segments = useMemo(() => {
    let offsetAccum = 0
    return slices.map((item) => {
      const fraction = item.percentage / 100
      const length = Math.max(0, fraction * circumference)
      const dashOffset = -offsetAccum
      offsetAccum += length
      return {
        ...item,
        dashArray: `${length.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: dashOffset.toFixed(2),
      }
    })
  }, [circumference, slices])

  const hovered = hoveredIdx !== null ? segments[hoveredIdx] : null

  return (
    <div className="surface-card flex h-full flex-col p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
      <div className="flex shrink-0 items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <PieChartIcon className="h-4 w-4 text-[#215DE9]" />
            <span>{title}</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="flex min-h-[260px] flex-1 items-center justify-center text-center text-xs text-[#64748B]">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col justify-between gap-5">
          <div className="flex flex-1 items-center justify-center py-2">
            <div className="relative h-52 w-52 shrink-0 sm:h-56 sm:w-56 xl:h-60 xl:w-60">
              <svg
                viewBox="0 0 180 180"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label={title}
              >
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="22"
                />
                {segments.map((seg, idx) => (
                  <circle
                    key={seg.id}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredIdx === idx ? 26 : 22}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="w-full truncate text-[11px] font-medium text-[#64748B]">
                  {hovered ? hovered.label : centerLabel}
                </span>
                <span className="mt-0.5 w-full truncate text-sm font-bold text-[#18213B] sm:text-base">
                  {hovered
                    ? (hovered.valueLabel ??
                      `${hovered.count} (${hovered.percentage.toFixed(0)}%)`)
                    : centerValue}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full space-y-1.5 border-t border-[#E7ECF3] pt-3.5">
            {segments.map((seg, idx) => (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-xs ${
                  hoveredIdx === idx ? 'bg-[#F0F4FF]' : ''
                }`}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate font-medium text-[#18213B]">
                    {seg.label}
                  </span>
                </span>
                <div className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-[#E7ECF3] sm:block">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(0, seg.percentage))}%`,
                      backgroundColor: seg.color,
                    }}
                  />
                </div>
                <span className="shrink-0 font-semibold text-[#18213B]">
                  {seg.valueLabel ?? `${seg.count} (${seg.percentage.toFixed(0)}%)`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
})

export interface BarSeriesConfig {
  key: string
  label: string
  color: string
}

export interface GroupedBarItem {
  id: string
  label: string
  sublabel?: string
  values: Record<string, number | null>
  formattedValues?: Record<string, string>
}

export const ReportGroupedBarChart = memo(function ReportGroupedBarChart({
  title,
  subtitle,
  series,
  items,
  maxValue = 100,
  emptyMessage = 'No data available for current filter.',
}: {
  title: string
  subtitle: string
  series: BarSeriesConfig[]
  items: GroupedBarItem[]
  maxValue?: number
  emptyMessage?: string
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const safeMax = Math.max(1, maxValue)
  const hoveredItem =
    hoveredId !== null ? items.find((i) => i.id === hoveredId) ?? null : null

  return (
    <div className="surface-card flex h-full flex-col p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <BarChart3 className="h-4 w-4 text-[#215DE9]" />
            <span>{title}</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#64748B]">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: s.color }}
              />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[190px] items-center justify-center text-center text-xs text-[#64748B]">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {/* Fixed-height single-line tooltip strip prevents vertical layout shifts on hover */}
          <div
            className={`flex h-7 items-center justify-between gap-2 overflow-hidden rounded-lg border px-2.5 text-[11px] whitespace-nowrap ${
              hoveredItem
                ? 'border-[#AFC5FF]/70 bg-[#F0F4FF]/80 text-[#18213B]'
                : 'border-[#E7ECF3]/70 bg-[#FAFBFD] text-[#64748B]'
            }`}
          >
            {hoveredItem ? (
              <>
                <span className="min-w-0 truncate font-semibold text-[#18213B]">
                  {hoveredItem.label}
                </span>
                <div className="flex shrink-0 items-center gap-2.5">
                  {series.map((s) => {
                    const raw = hoveredItem.values[s.key]
                    const display =
                      hoveredItem.formattedValues?.[s.key] ??
                      (raw === null || raw === undefined ? 'N/A' : `${raw}%`)
                    return (
                      <span key={s.key} className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        <strong className="font-semibold text-[#18213B]">
                          {display}
                        </strong>
                      </span>
                    )
                  })}
                </div>
              </>
            ) : (
              <span className="truncate">
                Hover any row below to inspect exact series values
              </span>
            )}
          </div>

          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`rounded-xl border px-3 py-2 ${
                  hoveredId === item.id
                    ? 'border-[#AFC5FF] bg-[#F7F9FF]'
                    : 'border-transparent bg-[#FAFBFD]'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[#18213B]">
                    {item.label}
                  </span>
                  {item.sublabel && (
                    <span className="shrink-0 text-[11px] text-[#64748B]">
                      {item.sublabel}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {series.map((s) => {
                    const val = item.values[s.key]
                    const pct =
                      val === null || val === undefined
                        ? 0
                        : Math.min(100, Math.max(0, (val / safeMax) * 100))
                    const display =
                      item.formattedValues?.[s.key] ??
                      (val === null || val === undefined ? 'No report' : `${val}%`)

                    return (
                      <div key={s.key} className="flex items-center gap-2 text-[11px]">
                        <span className="w-[72px] shrink-0 truncate text-[#64748B] sm:w-[82px]">
                          {s.label}
                        </span>
                        <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#E7ECF3]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: s.color,
                            }}
                          />
                        </div>
                        <span className="min-w-[44px] shrink-0 text-right font-semibold text-[#18213B]">
                          {display}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
})

export interface StackedRowItem {
  id: string
  label: string
  totalLabel: string
  segments: Array<{
    key: string
    label: string
    value: number
    color: string
  }>
}

export const ReportStackedBarsCard = memo(function ReportStackedBarsCard({
  title,
  subtitle,
  legend,
  items,
  emptyMessage = 'No records match the current filters.',
}: {
  title: string
  subtitle: string
  legend: Array<{ label: string; color: string }>
  items: StackedRowItem[]
  emptyMessage?: string
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const hovered =
    hoveredId !== null ? items.find((i) => i.id === hoveredId) ?? null : null

  return (
    <div className="surface-card flex h-full flex-col p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <BarChart3 className="h-4 w-4 text-[#215DE9]" />
            <span>{title}</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-[#64748B]">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[190px] items-center justify-center text-center text-xs text-[#64748B]">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {/* Fixed-height single-line tooltip strip prevents vertical layout shifts on hover */}
          <div
            className={`flex h-7 items-center justify-between gap-2 overflow-hidden rounded-lg border px-2.5 text-[11px] whitespace-nowrap ${
              hovered
                ? 'border-[#AFC5FF]/70 bg-[#F0F4FF]/80 text-[#18213B]'
                : 'border-[#E7ECF3]/70 bg-[#FAFBFD] text-[#64748B]'
            }`}
          >
            {hovered ? (
              <>
                <span className="min-w-0 truncate font-semibold text-[#18213B]">
                  {hovered.label}
                </span>
                <div className="flex shrink-0 items-center gap-2.5">
                  {hovered.segments.map((seg) => (
                    <span key={seg.key} className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="hidden text-[#64748B] sm:inline">
                        {seg.label}:
                      </span>
                      <strong className="font-semibold text-[#18213B]">
                        {seg.value}
                      </strong>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <span className="truncate">
                Hover any bar below for segment counts
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {items.map((item) => {
              const total = item.segments.reduce((s, seg) => s + seg.value, 0)
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`rounded-xl border px-2.5 py-1.5 ${
                    hoveredId === item.id
                      ? 'border-[#AFC5FF] bg-[#F7F9FF]'
                      : 'border-transparent'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-[#18213B]">
                      {item.label}
                    </span>
                    <span className="shrink-0 font-semibold text-[#18213B]">
                      {item.totalLabel}
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E7ECF3]">
                    {total > 0 &&
                      item.segments.map((seg) => {
                        const pct = (seg.value / total) * 100
                        if (pct <= 0) return null
                        return (
                          <div
                            key={seg.key}
                            style={{
                              width: `${pct}%`,
                              backgroundColor: seg.color,
                            }}
                            title={`${seg.label}: ${seg.value}`}
                          />
                        )
                      })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
})

export interface LineSeriesPoint {
  key: string
  label: string
  primaryValue: number
  secondaryValue: number
  primaryFormatted: string
  secondaryFormatted: string
}

const SVG_W = 460
const SVG_H = 170

function buildSmoothCurve(
  values: number[],
  maxVal: number,
  width: number,
  height: number,
) {
  const padX = 20
  const padY = 16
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
      line: `M ${coords[0].x - 20} ${coords[0].y.toFixed(1)} L ${coords[0].x + 20} ${coords[0].y.toFixed(1)}`,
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

export const ReportLineAreaChart = memo(function ReportLineAreaChart({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  points,
  emptyMessage = 'No dated transactions match the selected period.',
}: {
  title: string
  subtitle: string
  primaryLabel: string
  secondaryLabel: string
  points: LineSeriesPoint[]
  emptyMessage?: string
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const maxVal = useMemo(() => {
    let max = 1
    for (const p of points) {
      max = Math.max(max, p.primaryValue, p.secondaryValue)
    }
    return max * 1.12
  }, [points])

  const primaryCurve = useMemo(
    () =>
      buildSmoothCurve(
        points.map((p) => p.primaryValue),
        maxVal,
        SVG_W,
        SVG_H,
      ),
    [points, maxVal],
  )
  const secondaryCurve = useMemo(
    () =>
      buildSmoothCurve(
        points.map((p) => p.secondaryValue),
        maxVal,
        SVG_W,
        SVG_H,
      ),
    [points, maxVal],
  )

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null

  return (
    <div className="surface-card flex h-full flex-col p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <TrendingUp className="h-4 w-4 text-[#215DE9]" />
            <span>{title}</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#215DE9]" />
            <span>{primaryLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[#94A3B8]" />
            <span>{secondaryLabel}</span>
          </span>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex min-h-[220px] flex-1 items-center justify-center text-center text-xs text-[#64748B]">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
          {/* Fixed-height single-line tooltip strip prevents vertical SVG bounce */}
          <div
            className={`flex h-7 items-center justify-between gap-2 overflow-hidden rounded-lg border px-2.5 text-[11px] whitespace-nowrap ${
              hovered
                ? 'border-[#AFC5FF]/70 bg-[#F0F4FF]/80 text-[#18213B]'
                : 'border-[#E7ECF3]/70 bg-[#FAFBFD] text-[#64748B]'
            }`}
          >
            {hovered ? (
              <>
                <strong className="truncate font-semibold text-[#215DE9]">
                  {hovered.label}
                </strong>
                <span className="shrink-0 font-medium text-[#18213B]">
                  {primaryLabel}: {hovered.primaryFormatted} · {secondaryLabel}:{' '}
                  {hovered.secondaryFormatted}
                </span>
              </>
            ) : (
              <span className="truncate">
                Hover any data point or month to compare actual vs baseline
              </span>
            )}
          </div>

          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="my-auto h-52 w-full overflow-visible sm:h-60"
            role="img"
            aria-label={title}
          >
            <defs>
              <linearGradient id="reportAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#215DE9" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#215DE9" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((ratio) => (
              <line
                key={ratio}
                x1="20"
                y1={(16 + (SVG_H - 32) * ratio).toFixed(1)}
                x2={SVG_W - 20}
                y2={(16 + (SVG_H - 32) * ratio).toFixed(1)}
                stroke="#E7ECF3"
                strokeDasharray="4 4"
              />
            ))}

            {primaryCurve.area && (
              <path d={primaryCurve.area} fill="url(#reportAreaFill)" />
            )}

            {secondaryCurve.line && (
              <path
                d={secondaryCurve.line}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}

            {primaryCurve.line && (
              <path
                d={primaryCurve.line}
                fill="none"
                stroke="#215DE9"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {primaryCurve.coords.map((pt, idx) => (
              <circle
                key={points[idx].key}
                cx={pt.x}
                cy={pt.y}
                r={hoveredIdx === idx ? 5.5 : 3.5}
                fill="#215DE9"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>

          <div className="flex items-center justify-between gap-2 px-1 text-[10px] font-medium text-[#64748B]">
            {points.map((pt, idx) => (
              <button
                key={pt.key}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`cursor-pointer truncate rounded px-1.5 py-0.5 ${
                  hoveredIdx === idx
                    ? 'bg-[#F0F4FF] text-[#215DE9]'
                    : ''
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
})

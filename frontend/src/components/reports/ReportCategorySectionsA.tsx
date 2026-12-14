import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Flag,
  IndianRupee,
  Wallet,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  BUDGET_HEALTH_BADGE_CLASS,
  BUDGET_HEALTH_BAR_CLASS,
} from '../budget/budgetMath'
import {
  PROGRESS_BAR_CLASS,
  STATUS_BADGE_CLASS,
  formatDisplayDate,
  formatInrCompact,
  formatInrExact,
} from '../projects/projectStatusStyles'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import {
  ReportDonutChart,
  ReportGroupedBarChart,
  ReportLineAreaChart,
  ReportStackedBarsCard,
} from './ReportCharts'
import type { ComputedReportsData } from './reportsAnalyticsMath'

interface CategorySectionProps {
  data: ComputedReportsData
  onOpenProjectDetails: (projectId: string) => void
}

const PROJECT_PROGRESS_SERIES = [
  { key: 'baseline', label: 'Baseline %', color: '#215DE9' },
  { key: 'field', label: 'Field %', color: '#63D2A1' },
  { key: 'tasks', label: 'Tasks %', color: '#6366F1' },
]

const TASK_STACKED_LEGEND = [
  { label: 'Completed', color: '#63D2A1' },
  { label: 'In Progress', color: '#215DE9' },
  { label: 'Pending', color: '#CBD5E1' },
]

export function ProjectPerformanceSection({
  data,
  onOpenProjectDetails,
}: CategorySectionProps) {
  const { projectPerformanceRows, statusDistribution, milestoneOverview } = data

  const progressBars = useMemo(
    () =>
      projectPerformanceRows.map((row) => ({
        id: row.project.id,
        label: row.project.name,
        sublabel: `${row.project.id} · ${row.project.status} · ${row.completedTasks}/${row.totalTasks} tasks`,
        values: {
          baseline: row.baselineProgress,
          field: row.fieldReportedProgress,
          tasks: row.taskCompletionPct,
        },
        formattedValues: {
          baseline: `${row.baselineProgress}%`,
          field:
            row.fieldReportedProgress === null
              ? 'No report'
              : `${row.fieldReportedProgress}%`,
          tasks: `${row.taskCompletionPct}%`,
        },
      })),
    [projectPerformanceRows],
  )

  const statusSlices = useMemo(
    () =>
      statusDistribution.map((item) => ({
        id: item.status,
        label: item.status,
        count: item.count,
        percentage: item.percentage,
        color: item.color,
        valueLabel: `${item.count} (${item.percentage.toFixed(0)}%)`,
      })),
    [statusDistribution],
  )

  return (
    <div className="space-y-4">
      {/* Progress Distinction Notice */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#AFC5FF]/60 bg-[#F0F4FF]/80 px-4 py-2.5 text-xs text-[#18213B]">
        <Flag className="h-4 w-4 shrink-0 text-[#215DE9]" />
        <span>
          <strong className="font-semibold">Progress Definition Guide:</strong>{' '}
          <span className="text-[#64748B]">
            <strong>Baseline %</strong> comes from project schedule records,{' '}
            <strong>Field-Reported %</strong> comes from the latest daily site report in range, and{' '}
            <strong>Task Completion %</strong> is derived from completed vs total tasks.
          </span>
        </span>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ReportGroupedBarChart
            title="Baseline vs Field-Reported vs Task Completion"
            subtitle="Side-by-side schedule comparison across scoped projects"
            series={PROJECT_PROGRESS_SERIES}
            items={progressBars}
            maxValue={100}
            emptyMessage="No projects match the selected filters."
          />
        </div>

        <div className="xl:col-span-5">
          <ReportDonutChart
            title="Project Status Distribution"
            subtitle="Active projects grouped by current delivery status"
            centerLabel="Projects"
            centerValue={String(projectPerformanceRows.length)}
            slices={statusSlices}
            emptyMessage="No projects match the selected filters."
          />
        </div>
      </div>

      {/* Milestones & Deadlines Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card p-4 sm:p-5 lg:col-span-4 print:break-inside-avoid print:shadow-none">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <CheckCircle2 className="h-4 w-4 text-[#215DE9]" />
            <span>Milestone Stage Summary</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Tracked milestones in the active project and date scope
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3">
              <p className="text-[11px] font-medium text-[#64748B]">
                Total Milestones
              </p>
              <p className="mt-1 text-xl font-semibold text-[#18213B]">
                {milestoneOverview.total}
              </p>
            </div>
            <div className="rounded-xl border border-[#63D2A1]/40 bg-[#63D2A1]/15 p-3">
              <p className="text-[11px] font-medium text-emerald-900">
                Completed
              </p>
              <p className="mt-1 text-xl font-semibold text-emerald-800">
                {milestoneOverview.completed}
              </p>
            </div>
            <div className="rounded-xl border border-[#AFC5FF]/60 bg-[#F0F4FF] p-3">
              <p className="text-[11px] font-medium text-[#215DE9]">
                In Progress
              </p>
              <p className="mt-1 text-xl font-semibold text-[#215DE9]">
                {milestoneOverview.inProgress}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Pending</p>
              <p className="mt-1 text-xl font-semibold text-[#18213B]">
                {milestoneOverview.pending}
              </p>
            </div>
          </div>
        </div>

        <div className="surface-card p-4 sm:p-5 lg:col-span-8 print:break-inside-avoid print:shadow-none">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#18213B]">
            <CalendarClock className="h-4 w-4 text-[#215DE9]" />
            <span>Upcoming Project & Milestone Deadlines</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Chronological target dates for open milestones and planned project handovers
          </p>

          {milestoneOverview.upcomingDeadlines.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#E7ECF3] bg-[#FAFBFD] py-8 text-center text-xs text-[#64748B]">
              No open milestone or project handover deadlines match current filters.
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {milestoneOverview.upcomingDeadlines.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenProjectDetails(item.projectId)}
                  className="flex cursor-pointer items-start justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3 text-left transition-colors hover:border-[#AFC5FF] hover:bg-[#F7F9FF]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#18213B]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                      {item.projectName} · {item.linkedTasksLabel}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full border border-[#E7ECF3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#18213B]">
                      {item.status} · {item.completionPct}%
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[#215DE9]">
                    {formatDisplayDate(item.targetDate)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Project-Wise Comparison Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Project Performance Breakdown
          </h3>
          <p className="text-xs text-[#64748B]">
            Baseline schedule, latest field progress, task completion, and milestone totals per active project
          </p>
        </div>

        {projectPerformanceRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No projects match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['104']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Project ID
                  </th>
                  <th
                    className={`w-[210px] min-w-[200px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                  >
                    Project Name
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Status</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Baseline %
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Field Progress %
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Task Completion %
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Milestones</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Target Handover
                  </th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {projectPerformanceRows.map((row) => {
                  const surface = getStickyRowSurface(
                    row.project.status === 'At Risk' ||
                      row.project.status === 'Delayed'
                      ? 'alert'
                      : 'default',
                  )
                  return (
                    <tr
                      key={row.project.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['104']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer hover:underline"
                        >
                          {row.project.id}
                        </button>
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer text-left hover:text-[#215DE9]"
                        >
                          {row.project.name}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[row.project.status]}`}
                        >
                          {row.project.status}
                        </span>
                      </td>
                      <td className="min-w-[165px] px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 min-w-[100px] flex-1 max-w-[168px] overflow-hidden rounded-full bg-[#E7ECF3]">
                            <div
                              className={`h-full rounded-full ${PROGRESS_BAR_CLASS[row.project.status]}`}
                              style={{ width: `${row.baselineProgress}%` }}
                            />
                          </div>
                          <span className="w-10 shrink-0 text-right font-semibold text-[#18213B]">
                            {row.baselineProgress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium text-[#18213B]">
                        {row.fieldReportedProgress === null ? (
                          <span className="text-[#64748B]">No report</span>
                        ) : (
                          <span>
                            {row.fieldReportedProgress}%{' '}
                            <span className="text-[10px] text-[#64748B]">
                              ({formatDisplayDate(row.fieldReportDate ?? '')})
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 font-medium text-[#18213B]">
                        {row.taskCompletionPct}%{' '}
                        <span className="text-[10px] text-[#64748B]">
                          ({row.completedTasks}/{row.totalTasks})
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {row.completedMilestones} done · {row.pendingMilestones}{' '}
                        open
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {formatDisplayDate(row.project.expectedCompletionDate)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export function FinancialReportSection({
  data,
  onOpenProjectDetails,
}: CategorySectionProps) {
  const {
    financialSummary,
    projectBudgetRows,
    monthlyExpenseSeries,
    expenseCategoryDistribution,
    scopedExpensesCount,
    hasDateFilter,
  } = data

  const linePoints = useMemo(
    () =>
      monthlyExpenseSeries.map((pt) => ({
        key: pt.monthKey,
        label: pt.label,
        primaryValue: pt.actualSpent,
        secondaryValue: pt.plannedBaseline,
        primaryFormatted: formatInrCompact(pt.actualSpent),
        secondaryFormatted: formatInrCompact(pt.plannedBaseline),
      })),
    [monthlyExpenseSeries],
  )

  const categorySlices = useMemo(
    () =>
      expenseCategoryDistribution.map((item) => ({
        id: item.category,
        label: item.category,
        count: item.count,
        percentage: item.percentage,
        color: item.color,
        valueLabel: `${formatInrCompact(item.amount)} (${item.percentage.toFixed(0)}%)`,
      })),
    [expenseCategoryDistribution],
  )

  return (
    <div className="space-y-4">
      {/* Financial KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Allocated Budget</span>
            <Wallet className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {formatInrCompact(financialSummary.totalAllocated)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            Across {projectBudgetRows.length} scoped active project(s)
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>{hasDateFilter ? 'Expenses in Period' : 'Actual Expenses'}</span>
            <IndianRupee className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {formatInrCompact(financialSummary.totalSpent)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            {scopedExpensesCount} recorded expense item(s)
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Remaining Budget</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p
            className={`mt-1.5 text-xl font-semibold ${
              financialSummary.remainingBudget < 0
                ? 'text-red-600'
                : 'text-emerald-700'
            }`}
          >
            {formatInrCompact(financialSummary.remainingBudget)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            Pending/overdue payables:{' '}
            {formatInrCompact(financialSummary.pendingOrOverdueAmount)}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Budget Utilization</span>
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
            {financialSummary.utilizationPct.toFixed(1)}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            {financialSummary.overBudgetCount} over budget ·{' '}
            {financialSummary.nearLimitCount} near limit
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ReportLineAreaChart
            title="Monthly Expense Trends"
            subtitle="Recorded monthly expenditure vs linear baseline target"
            primaryLabel="Actual Spent"
            secondaryLabel="Monthly Baseline"
            points={linePoints}
          />
        </div>

        <div className="xl:col-span-5">
          <ReportDonutChart
            title="Expense Category Distribution"
            subtitle="Share of filtered expenses by construction cost head"
            centerLabel="Total Spend"
            centerValue={formatInrCompact(financialSummary.totalSpent)}
            slices={categorySlices}
          />
        </div>
      </div>

      {/* Project-wise Financial Comparison Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Project-Wise Financial Comparison
          </h3>
          <p className="text-xs text-[#64748B]">
            Allocated capital, recorded expenditure, remaining funds, and utilization health per project
          </p>
        </div>

        {projectBudgetRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No projects match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[940px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['104']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Project ID
                  </th>
                  <th
                    className={`w-[210px] min-w-[200px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                  >
                    Project Name
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Allocated Budget
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Actual Spent
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Remaining Budget
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Utilization</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Budget Status
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Expenses</th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {projectBudgetRows.map((row) => {
                  const surface = getStickyRowSurface(
                    row.status === 'Over Budget' ? 'alert' : 'default',
                  )
                  return (
                    <tr
                      key={row.project.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['104']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer hover:underline"
                        >
                          {row.project.id}
                        </button>
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer text-left hover:text-[#215DE9]"
                        >
                          {row.project.name}
                        </button>
                      </td>
                      <td
                        title={formatInrExact(row.allocated)}
                        className="px-3 py-3 font-medium text-[#18213B]"
                      >
                        {formatInrCompact(row.allocated)}
                      </td>
                      <td
                        title={formatInrExact(row.spent)}
                        className="px-3 py-3 font-semibold text-[#18213B]"
                      >
                        {formatInrCompact(row.spent)}
                      </td>
                      <td
                        title={formatInrExact(row.remaining)}
                        className={`px-3 py-3 font-medium ${
                          row.remaining < 0
                            ? 'text-red-600'
                            : 'text-emerald-700'
                        }`}
                      >
                        {formatInrCompact(row.remaining)}
                      </td>
                      <td className="min-w-[165px] px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 min-w-[100px] flex-1 max-w-[168px] overflow-hidden rounded-full bg-[#E7ECF3]">
                            <div
                              className={`h-full rounded-full ${BUDGET_HEALTH_BAR_CLASS[row.status]}`}
                              style={{
                                width: `${Math.min(100, row.utilizationPct)}%`,
                              }}
                            />
                          </div>
                          <span className="w-12 shrink-0 text-right font-semibold text-[#18213B]">
                            {row.utilizationPct.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${BUDGET_HEALTH_BADGE_CLASS[row.status]}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {row.expenseCount} entry(s)
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export function TaskPerformanceSection({
  data,
  onOpenProjectDetails,
}: CategorySectionProps) {
  const { taskSummary, taskPriorityDistribution, taskProjectRows } = data

  const stackedProjectItems = useMemo(
    () =>
      taskProjectRows.map((row) => ({
        id: row.project.id,
        label: `${row.project.id} · ${row.project.name}`,
        totalLabel: `${row.completionPct}% (${row.completed}/${row.total})`,
        segments: [
          {
            key: 'completed',
            label: 'Completed',
            value: row.completed,
            color: '#63D2A1',
          },
          {
            key: 'inProgress',
            label: 'In Progress',
            value: row.inProgress,
            color: '#215DE9',
          },
          {
            key: 'pending',
            label: 'Pending',
            value: row.pending,
            color: '#CBD5E1',
          },
        ],
      })),
    [taskProjectRows],
  )

  const prioritySlices = useMemo(
    () =>
      taskPriorityDistribution.map((item) => ({
        id: item.priority,
        label: `${item.priority} Priority`,
        count: item.count,
        percentage: item.percentage,
        color: item.color,
        valueLabel: `${item.count} (${item.percentage.toFixed(0)}%)`,
      })),
    [taskPriorityDistribution],
  )

  return (
    <div className="space-y-4">
      {/* Task KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Total Tasks</span>
            <ClipboardList className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {taskSummary.total}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Completed</p>
          <p className="mt-1.5 text-xl font-semibold text-emerald-700">
            {taskSummary.completed}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {taskSummary.completionPct}% completion rate
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">In Progress</p>
          <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
            {taskSummary.inProgress}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Pending</p>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {taskSummary.pending}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Overdue Tasks</p>
          <p className="mt-1.5 text-xl font-semibold text-red-600">
            {taskSummary.overdue}
          </p>
          <p className="text-[11px] text-[#64748B]">
            Past due date & open
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ReportStackedBarsCard
            title="Project-Wise Task Completion"
            subtitle="Task status split across scoped construction projects"
            legend={TASK_STACKED_LEGEND}
            items={stackedProjectItems}
          />
        </div>

        <div className="xl:col-span-5">
          <ReportDonutChart
            title="Task Priority Distribution"
            subtitle="Share of High, Medium, and Low priority deliverables"
            centerLabel="Tasks"
            centerValue={String(taskSummary.total)}
            slices={prioritySlices}
          />
        </div>
      </div>

      {/* Project-Wise Task Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Project-Wise Task Execution Table
          </h3>
          <p className="text-xs text-[#64748B]">
            Exact task counts and overdue items synchronized with Tasks & Milestones
          </p>
        </div>

        {taskProjectRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No project task records match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['104']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Project ID
                  </th>
                  <th
                    className={`w-[210px] min-w-[200px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                  >
                    Project Name
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Total Tasks</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Completed</th>
                  <th className="whitespace-nowrap px-3 py-2.5">In Progress</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Pending</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Overdue</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Completion</th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {taskProjectRows.map((row) => {
                  const surface = getStickyRowSurface(
                    row.overdue > 0 ? 'alert' : 'default',
                  )
                  return (
                    <tr
                      key={row.project.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['104']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer hover:underline"
                        >
                          {row.project.id}
                        </button>
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(row.project.id)}
                          className="cursor-pointer text-left hover:text-[#215DE9]"
                        >
                          {row.project.name}
                        </button>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#18213B]">
                        {row.total}
                      </td>
                      <td className="px-3 py-3 font-medium text-emerald-700">
                        {row.completed}
                      </td>
                      <td className="px-3 py-3 font-medium text-[#215DE9]">
                        {row.inProgress}
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">{row.pending}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`font-semibold ${
                            row.overdue > 0 ? 'text-red-600' : 'text-[#64748B]'
                          }`}
                        >
                          {row.overdue}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#18213B]">
                        {row.completionPct}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Info,
  Package,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  STOCK_STATUS_BADGE_CLASS,
  formatQuantity,
  formatUnitSummaryList,
} from '../materials/inventoryMath'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import {
  ISSUE_SEVERITY_BADGE_CLASS,
  ISSUE_STATUS_BADGE_CLASS,
  getIssueNotesLabel,
} from '../siteProgress/siteProgressUtils'
import { TeamAvatar } from '../team/TeamAvatar'
import { AVAILABILITY_BADGE_CLASS } from '../team/teamStatusStyles'
import {
  ReportDonutChart,
  ReportGroupedBarChart,
  ReportStackedBarsCard,
} from './ReportCharts'
import type { ComputedReportsData } from './reportsAnalyticsMath'

interface SectionBProps {
  data: ComputedReportsData
  onOpenProjectDetails: (projectId: string) => void
}

const INVENTORY_CATEGORY_LEGEND = [
  { label: 'In Stock', color: '#63D2A1' },
  { label: 'Low Stock', color: '#FECE0A' },
  { label: 'Out of Stock', color: '#EF4444' },
]

const INVENTORY_TRANSACTION_SERIES = [
  { key: 'stockIn', label: 'Stock In', color: '#63D2A1' },
  { key: 'stockOut', label: 'Used', color: '#215DE9' },
]

const SITE_PROGRESS_SERIES = [
  { key: 'field', label: 'Field %', color: '#63D2A1' },
  { key: 'baseline', label: 'Baseline %', color: '#215DE9' },
]

const TEAM_WORKLOAD_LEGEND = [
  { label: 'Completed', color: '#63D2A1' },
  { label: 'In Progress', color: '#215DE9' },
  { label: 'Pending', color: '#CBD5E1' },
]

export function InventoryReportSection({
  data,
  onOpenProjectDetails,
}: SectionBProps) {
  const {
    inventorySummary,
    inventoryCategoryDistribution,
    inventoryUsageByProject,
    inventoryRows,
    scopedTransactionsCount,
    hasDateFilter,
  } = data

  const categoryStackedItems = useMemo(
    () =>
      inventoryCategoryDistribution.map((cat) => ({
        id: cat.category,
        label: cat.category,
        totalLabel: `${cat.itemCount} material${cat.itemCount === 1 ? '' : 's'}`,
        segments: [
          {
            key: 'inStock',
            label: 'In Stock',
            value: cat.inStockCount,
            color: '#63D2A1',
          },
          {
            key: 'lowStock',
            label: 'Low Stock',
            value: cat.lowStockCount,
            color: '#FECE0A',
          },
          {
            key: 'outStock',
            label: 'Out of Stock',
            value: cat.outOfStockCount,
            color: '#EF4444',
          },
        ],
      })),
    [inventoryCategoryDistribution],
  )

  const projectTransactionItems = useMemo(
    () =>
      inventoryUsageByProject.map((proj) => ({
        id: proj.projectId,
        label: proj.projectName,
        sublabel: `${proj.materialCount} SKUs`,
        values: {
          stockIn: proj.stockInCount,
          stockOut: proj.stockOutCount,
        },
        formattedValues: {
          stockIn: `${proj.stockInCount} in`,
          stockOut: `${proj.stockOutCount} out`,
        },
      })),
    [inventoryUsageByProject],
  )

  const maxProjectTransactions = Math.max(
    1,
    ...inventoryUsageByProject.map((p) =>
      Math.max(p.stockInCount, p.stockOutCount),
    ),
  )

  return (
    <div className="space-y-4">
      {/* Strict Unit Integrity Note */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#AFC5FF]/60 bg-[#F0F4FF]/80 px-4 py-2.5 text-xs text-[#18213B]">
        <Info className="h-4 w-4 shrink-0 text-[#215DE9]" />
        <span>
          <strong className="font-semibold">Measurement Unit Integrity:</strong>{' '}
          <span className="text-[#64748B]">
            Inventory KPIs and category charts track active SKU counts and transaction counts; physical stock quantities remain strictly grouped by measurement unit (Bags, Tonnes, Litres, Pieces, Cubic metres) and are never added across incompatible units.
          </span>
        </span>
      </div>

      {/* Inventory KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Active Materials</span>
            <Package className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {inventorySummary.totalMaterials}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">With Available Stock</p>
          <p className="mt-1.5 text-xl font-semibold text-emerald-700">
            {inventorySummary.materialsWithAvailableStock}
          </p>
          <p className="text-[11px] text-[#64748B]">SKUs &gt; 0 units</p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Low Stock Items</p>
          <p className="mt-1.5 text-xl font-semibold text-amber-800">
            {inventorySummary.lowStockCount}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Out of Stock Items</p>
          <p className="mt-1.5 text-xl font-semibold text-red-600">
            {inventorySummary.outOfStockCount}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">
            {hasDateFilter ? 'Period Movements' : 'Total Transactions'}
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
            {scopedTransactionsCount}
          </p>
          <p className="text-[11px] text-[#64748B]">Stock-In & Usage logs</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
        <ReportStackedBarsCard
          title="Material Category Distribution"
          subtitle="Active material counts grouped by category and stock health"
          legend={INVENTORY_CATEGORY_LEGEND}
          items={categoryStackedItems}
        />

        <ReportGroupedBarChart
          title="Stock Received vs Consumed by Project"
          subtitle={`${hasDateFilter ? 'Filtered period' : 'Recorded'} Stock-In and Stock-Out transaction frequency`}
          series={INVENTORY_TRANSACTION_SERIES}
          items={projectTransactionItems}
          maxValue={maxProjectTransactions}
        />
      </div>

      {/* Unit-Grouped Project Usage Summary */}
      {inventoryUsageByProject.length > 0 && (
        <div className="surface-card p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Project Inventory Summary by Measurement Unit
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Current available quantities summarized cleanly per unit without mixing incompatible units
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {inventoryUsageByProject.map((proj) => (
              <div
                key={proj.projectId}
                className="rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onOpenProjectDetails(proj.projectId)}
                  className="cursor-pointer font-semibold text-[#18213B] hover:text-[#215DE9]"
                >
                  {proj.projectName} ({proj.projectId})
                </button>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Available:{' '}
                  <strong className="font-medium text-[#18213B]">
                    {formatUnitSummaryList(proj.unitSummaries, 'available', 3)}
                  </strong>
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  Consumed:{' '}
                  <strong className="font-medium text-[#18213B]">
                    {formatUnitSummaryList(proj.unitSummaries, 'used', 3)}
                  </strong>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Materials & Stock Movement Register
          </h3>
          <p className="text-xs text-[#64748B]">
            Current stock balance paired with {hasDateFilter ? 'date-filtered' : 'cumulative'} received and consumed quantities per SKU
          </p>
        </div>

        {inventoryRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No active materials match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['100']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Material ID
                  </th>
                  <th
                    className={`w-[220px] min-w-[200px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['100']}`}
                  >
                    Material Name
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Category</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Project</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Current Available
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Reorder Level
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    {hasDateFilter ? 'Received (Period)' : 'Total Received'}
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    {hasDateFilter ? 'Used (Period)' : 'Total Used'}
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Stock Status
                  </th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {inventoryRows.map(({ material, projectName, periodReceived, periodUsed }) => {
                  const surface = getStickyRowSurface(
                    material.stockStatus === 'Out of Stock' ? 'alert' : 'default',
                  )
                  return (
                    <tr
                      key={material.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['100']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        {material.id}
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                      >
                        <span className="line-clamp-2" title={material.name}>
                          {material.name}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {material.category}
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {projectName}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#18213B]">
                        {formatQuantity(material.availableQuantity)}{' '}
                        <span className="font-normal text-[#64748B]">
                          {material.unit}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {formatQuantity(material.reorderLevel)} {material.unit}
                      </td>
                      <td className="px-3 py-3 font-medium text-emerald-700">
                        +{formatQuantity(periodReceived)} {material.unit}
                      </td>
                      <td className="px-3 py-3 font-medium text-[#215DE9]">
                        -{formatQuantity(periodUsed)} {material.unit}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STOCK_STATUS_BADGE_CLASS[material.stockStatus]}`}
                        >
                          {material.stockStatus}
                        </span>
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

export function SiteProgressReportSection({
  data,
  onOpenProjectDetails,
}: SectionBProps) {
  const {
    overview,
    scopedReports,
    scopedIssues,
    siteIssuesSummary,
    issueSeverityDistribution,
    siteProjectProgressRows,
    recentSiteActivities,
  } = data

  const siteBars = useMemo(
    () =>
      siteProjectProgressRows.map((row) => ({
        id: row.project.id,
        label: row.project.name,
        sublabel: `${row.reportsCount} log(s) · ${row.openIssuesCount} open issue(s)`,
        values: {
          field: row.latestReport ? row.latestReport.reportedProgress : null,
          baseline: row.baselineProgress,
        },
        formattedValues: {
          field: row.latestReport
            ? `${row.latestReport.reportedProgress}%`
            : 'No report',
          baseline: `${row.baselineProgress}%`,
        },
      })),
    [siteProjectProgressRows],
  )

  const severitySlices = useMemo(
    () =>
      issueSeverityDistribution
        .filter((i) => i.count > 0)
        .map((item) => ({
          id: item.severity,
          label: `${item.severity} Severity`,
          count: item.count,
          percentage: item.percentage,
          color: item.color,
          valueLabel: `${item.count} (${item.percentage.toFixed(0)}%)`,
        })),
    [issueSeverityDistribution],
  )

  return (
    <div className="space-y-4">
      {/* Site Progress KPIs */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Daily Site Reports</span>
            <Camera className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {scopedReports.length}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Avg Field Progress</span>
            <Activity className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
            {overview.averageFieldReportedProgress === null
              ? 'N/A'
              : `${overview.averageFieldReportedProgress}%`}
          </p>
          <p className="text-[11px] text-[#64748B]">
            From latest site report per project
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Open / In-Progress Issues</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-amber-800">
            {siteIssuesSummary.openCount + siteIssuesSummary.inProgressCount}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {siteIssuesSummary.openCount} Open ·{' '}
            {siteIssuesSummary.inProgressCount} In Progress
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Resolved Issues</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-emerald-700">
            {siteIssuesSummary.resolvedCount}
          </p>
          <p className="text-[11px] text-[#64748B]">
            Out of {siteIssuesSummary.totalCount} total logged issues
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ReportGroupedBarChart
            title="Project-Wise Field-Reported vs Baseline Progress"
            subtitle="Comparing field log assessments against project baseline schedules"
            series={SITE_PROGRESS_SERIES}
            items={siteBars}
            maxValue={100}
          />
        </div>

        <div className="xl:col-span-5">
          <ReportDonutChart
            title="Site Issue Severity Distribution"
            subtitle="All logged site issues grouped by severity impact"
            centerLabel="Total Issues"
            centerValue={String(siteIssuesSummary.totalCount)}
            slices={severitySlices}
            emptyMessage="No site issues recorded for the selected filters."
          />
        </div>
      </div>

      {/* Daily Site Reports & Delays Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Daily Site Reports & Reported Delays
          </h3>
          <p className="text-xs text-[#64748B]">
            Filtered site reports documenting completed work, reported completion %, and site delays
          </p>
        </div>

        {scopedReports.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No daily site reports match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[940px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['100']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Report ID
                  </th>
                  <th
                    className={`w-[190px] min-w-[180px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['100']}`}
                  >
                    Project
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Date</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Field Progress
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Work Completed
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Reported Delays
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Photos</th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {scopedReports.map((rep) => {
                  const projectName =
                    data.scopedProjects.find((p) => p.id === rep.projectId)
                      ?.name ?? rep.projectId
                  const surface = getStickyRowSurface('default')
                  return (
                    <tr
                      key={rep.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['100']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        {rep.id}
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(rep.projectId)}
                          className="cursor-pointer text-left hover:text-[#215DE9]"
                        >
                          {projectName}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                        {formatDisplayDate(rep.reportDate)}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#215DE9]">
                        {rep.reportedProgress}%
                      </td>
                      <td className="max-w-[260px] px-3 py-3 text-[#18213B]">
                        <span className="line-clamp-2" title={rep.workCompleted}>
                          {rep.workCompleted}
                        </span>
                      </td>
                      <td className="max-w-[230px] px-3 py-3 text-[#64748B]">
                        <span
                          className="line-clamp-2"
                          title={rep.issuesOrDelays || 'None reported'}
                        >
                          {rep.issuesOrDelays || 'None reported'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {rep.photos.length}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Site Issues & Recent Activities Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="surface-card p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Site Issues & Field Notes
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Action, mitigation, and resolution notes by issue status
          </p>
          {scopedIssues.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#64748B]">
              No site issues match the current filters.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {scopedIssues.slice(0, 6).map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#18213B]">
                      {issue.id} · {issue.title}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${ISSUE_SEVERITY_BADGE_CLASS[issue.severity]}`}
                      >
                        {issue.severity}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${ISSUE_STATUS_BADGE_CLASS[issue.status]}`}
                      >
                        {issue.status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    <strong className="font-medium text-[#18213B]">
                      {getIssueNotesLabel(issue.status)}:
                    </strong>{' '}
                    {issue.resolutionNotes || issue.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-4 sm:p-5 print:break-inside-avoid print:shadow-none">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Recent Site & Project Activities
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Latest operational events across filtered construction projects
          </p>
          {recentSiteActivities.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#64748B]">
              No project activities recorded in scope.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {recentSiteActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#18213B]">
                      {act.title}
                    </span>
                    <span className="shrink-0 text-[10px] text-[#64748B]">
                      {act.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {act.description}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-[#215DE9]">
                    {act.projectName} · {act.actor}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function TeamPerformanceSection({ data }: { data: ComputedReportsData }) {
  const { teamSummary, teamRows } = data

  const workloadItems = useMemo(
    () =>
      teamRows.map((row) => ({
        id: row.member.id,
        label: `${row.member.name} (${row.member.role})`,
        totalLabel: `${row.totalTasks} task${row.totalTasks === 1 ? '' : 's'} · ${row.completionPct}% done`,
        segments: [
          {
            key: 'completed',
            label: 'Completed',
            value: row.completedTasks,
            color: '#63D2A1',
          },
          {
            key: 'inProgress',
            label: 'In Progress',
            value: row.inProgressTasks,
            color: '#215DE9',
          },
          {
            key: 'pending',
            label: 'Pending',
            value: row.pendingTasks,
            color: '#CBD5E1',
          },
        ],
      })),
    [teamRows],
  )

  const availabilitySlices = useMemo(
    () =>
      [
        {
          id: 'Available',
          label: 'Available',
          count: teamSummary.availableMembers,
          percentage:
            teamSummary.activeMembers > 0
              ? (teamSummary.availableMembers / teamSummary.activeMembers) * 100
              : 0,
          color: '#63D2A1',
        },
        {
          id: 'Busy',
          label: 'Busy',
          count: teamSummary.busyMembers,
          percentage:
            teamSummary.activeMembers > 0
              ? (teamSummary.busyMembers / teamSummary.activeMembers) * 100
              : 0,
          color: '#215DE9',
        },
        {
          id: 'On Leave',
          label: 'On Leave',
          count: teamSummary.onLeaveMembers,
          percentage:
            teamSummary.activeMembers > 0
              ? (teamSummary.onLeaveMembers / teamSummary.activeMembers) * 100
              : 0,
          color: '#FECE0A',
        },
      ].filter((item) => item.count > 0),
    [teamSummary],
  )

  return (
    <div className="space-y-4">
      {/* Team KPIs */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Active Members</span>
            <Users className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {teamSummary.activeMembers}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Assigned to Projects</p>
          <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
            {teamSummary.assignedMembersCount}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {teamSummary.totalAssignmentsCount} active role assignments
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Allocated Tasks</p>
          <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
            {teamSummary.totalAllocatedTasks}
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[#64748B]">Tasks Completed</p>
          <p className="mt-1.5 text-xl font-semibold text-emerald-700">
            {teamSummary.completedAllocatedTasks}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {teamSummary.totalAllocatedTasks > 0
              ? `${Math.round((teamSummary.completedAllocatedTasks / teamSummary.totalAllocatedTasks) * 100)}% completion`
              : 'No tasks allocated'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ReportStackedBarsCard
            title="Team Workload & Task Allocation"
            subtitle="Completed, in-progress, and pending tasks assigned per active member"
            legend={TEAM_WORKLOAD_LEGEND}
            items={workloadItems}
            emptyMessage="No team workload matches current project/date filters."
          />
        </div>

        <div className="xl:col-span-5">
          <ReportDonutChart
            title="Workforce Availability Status"
            subtitle="Active team readiness across the filtered project scope"
            centerLabel="Workforce"
            centerValue={String(teamSummary.activeMembers)}
            slices={availabilitySlices}
            emptyMessage="No team members match current filters."
          />
        </div>
      </div>

      {/* Team Table */}
      <div className="surface-card overflow-hidden p-4 sm:p-5 print:shadow-none">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#18213B]">
            Team Performance & Project Involvement Table
          </h3>
          <p className="text-xs text-[#64748B]">
            Active employee assignments, workload volume, and task delivery metrics
          </p>
        </div>

        {teamRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] py-10 text-center text-xs text-[#64748B]">
            No active team members match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                  <th
                    className={`${STICKY_COL1_BASE['100']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
                  >
                    Emp ID
                  </th>
                  <th
                    className={`w-[210px] min-w-[200px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['100']}`}
                  >
                    Team Member
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Department</th>
                  <th className="whitespace-nowrap px-3 py-2.5">
                    Availability
                  </th>
                  <th className="whitespace-nowrap px-3 py-2.5">Projects</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Total Tasks</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Completed</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Open / WIP</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Overdue</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Completion</th>
                </tr>
              </thead>
              <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                {teamRows.map((row) => {
                  const surface = getStickyRowSurface(
                    row.overdueTasks > 0 ? 'alert' : 'default',
                  )
                  return (
                    <tr
                      key={row.member.id}
                      className={`group/row transition-colors ${surface.rowBg}`}
                    >
                      <td
                        className={`${STICKY_COL1_BASE['100']} py-3 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${surface.stickyBg}`}
                      >
                        {row.member.employeeId}
                      </td>
                      <td
                        className={`px-3 py-3 sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                      >
                        <div className="flex items-center gap-2">
                          <TeamAvatar
                            name={row.member.name}
                            initials={row.member.initials}
                            avatarColor={row.member.avatarColor}
                            imageUrl={row.member.profileImageUrl}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#18213B]">
                              {row.member.name}
                            </p>
                            <p className="truncate text-[10px] text-[#64748B]">
                              {row.member.role}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">
                        {row.member.department}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[row.member.availability]}`}
                        >
                          {row.member.availability}
                        </span>
                      </td>
                      <td
                        title={row.assignedProjectNames.join(', ')}
                        className="px-3 py-3 font-medium text-[#18213B]"
                      >
                        {row.assignedProjectsCount}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#18213B]">
                        {row.totalTasks}
                      </td>
                      <td className="px-3 py-3 font-medium text-emerald-700">
                        {row.completedTasks}
                      </td>
                      <td className="px-3 py-3 text-[#215DE9]">
                        {row.inProgressTasks + row.pendingTasks}
                      </td>
                      <td
                        className={`px-3 py-3 font-semibold ${
                          row.overdueTasks > 0
                            ? 'text-red-600'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {row.overdueTasks}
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

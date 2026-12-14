import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FolderKanban,
  Info,
  Package,
  Printer,
  RotateCcw,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { BudgetAdjustment, Expense } from '../types/budget'
import type { ProjectDocument } from '../types/document'
import type { MaterialWithStock, StockTransaction } from '../types/material'
import type { Project } from '../types/project'
import type {
  GeneratedReportSnapshot,
  ReportCategoryId,
  ReportFilterCriteria,
  ReportStatusFilter,
} from '../types/reports'
import type { SiteIssue, SiteProgressReport } from '../types/siteProgress'
import type { Milestone, Task } from '../types/task'
import type { ProjectTeamAssignment, TeamMember } from '../types/team'
import {
  ALL_PROJECT_STATUSES,
  formatDisplayDate,
  formatInrCompact,
} from '../components/projects/projectStatusStyles'
import {
  ProjectPerformanceSection,
  FinancialReportSection,
  TaskPerformanceSection,
} from '../components/reports/ReportCategorySectionsA'
import {
  InventoryReportSection,
  SiteProgressReportSection,
  TeamPerformanceSection,
} from '../components/reports/ReportCategorySectionsB'
import {
  downloadCsvFile,
  sanitizeFilenameSegment,
} from '../components/reports/csvExport'
import {
  REPORT_CATEGORIES,
  computeCanonicalReportsData,
  type ComputedReportsData,
} from '../components/reports/reportsAnalyticsMath'
import { formatCurrentEventTimestamp } from '../components/tasks/taskStatusStyles'

interface ReportsPageProps {
  projects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  expenses: Expense[]
  budgetAdjustments: BudgetAdjustment[]
  enrichedMaterials: MaterialWithStock[]
  stockTransactions: StockTransaction[]
  teamMembers: TeamMember[]
  projectAssignments: ProjectTeamAssignment[]
  siteReports: SiteProgressReport[]
  siteIssues: SiteIssue[]
  documents: ProjectDocument[]
  todayIso: string
  onOpenProjectDetails: (projectId: string) => void
}

const CATEGORY_ICONS: Record<
  ReportCategoryId,
  typeof FolderKanban
> = {
  'project-performance': FolderKanban,
  financial: Wallet,
  'task-performance': ClipboardList,
  inventory: Package,
  'site-progress': Activity,
  'team-performance': Users,
}

function buildCsvPayload(
  category: ReportCategoryId,
  data: ComputedReportsData,
): { headers: string[]; rows: Array<Array<string | number | null>> } {
  switch (category) {
    case 'project-performance':
      return {
        headers: [
          'Project ID',
          'Project Name',
          'Status',
          'Baseline Progress (%)',
          'Field Progress (%)',
          'Latest Report Date',
          'Task Completion (%)',
          'Completed Tasks',
          'Total Tasks',
          'Completed Milestones',
          'Pending Milestones',
          'Target Handover Date',
        ],
        rows: data.projectPerformanceRows.map((row) => [
          row.project.id,
          row.project.name,
          row.project.status,
          row.baselineProgress,
          row.fieldReportedProgress ?? 'No report',
          row.fieldReportDate ?? 'N/A',
          row.taskCompletionPct,
          row.completedTasks,
          row.totalTasks,
          row.completedMilestones,
          row.pendingMilestones,
          row.project.expectedCompletionDate,
        ]),
      }

    case 'financial':
      return {
        headers: [
          'Project ID',
          'Project Name',
          'Allocated Budget (INR)',
          'Actual Spent (INR)',
          'Remaining Budget (INR)',
          'Utilization (%)',
          'Budget Status',
          'Expense Count',
        ],
        rows: data.projectBudgetRows.map((row) => [
          row.project.id,
          row.project.name,
          row.allocated,
          row.spent,
          row.remaining,
          Number(row.utilizationPct.toFixed(2)),
          row.status,
          row.expenseCount,
        ]),
      }

    case 'task-performance':
      return {
        headers: [
          'Project ID',
          'Project Name',
          'Total Tasks',
          'Completed',
          'In Progress',
          'Pending',
          'Overdue',
          'Completion (%)',
        ],
        rows: data.taskProjectRows.map((row) => [
          row.project.id,
          row.project.name,
          row.total,
          row.completed,
          row.inProgress,
          row.pending,
          row.overdue,
          row.completionPct,
        ]),
      }

    case 'inventory':
      return {
        headers: [
          'Material ID',
          'Material Name',
          'Category',
          'Project',
          'Current Available Qty',
          'Unit',
          'Reorder Level',
          'Received (Period)',
          'Used (Period)',
          'Stock Status',
        ],
        rows: data.inventoryRows.map((row) => [
          row.material.id,
          row.material.name,
          row.material.category,
          row.projectName,
          row.material.availableQuantity,
          row.material.unit,
          row.material.reorderLevel,
          row.periodReceived,
          row.periodUsed,
          row.material.stockStatus,
        ]),
      }

    case 'site-progress':
      return {
        headers: [
          'Report ID',
          'Project ID',
          'Project Name',
          'Report Date',
          'Field Progress (%)',
          'Work Completed',
          'Reported Delays',
          'Photos Count',
        ],
        rows: data.scopedReports.map((rep) => [
          rep.id,
          rep.projectId,
          data.scopedProjects.find((p) => p.id === rep.projectId)?.name ??
            rep.projectId,
          rep.reportDate,
          rep.reportedProgress,
          rep.workCompleted,
          rep.issuesOrDelays || 'None reported',
          rep.photos.length,
        ]),
      }

    case 'team-performance':
      return {
        headers: [
          'Employee ID',
          'Name',
          'Role',
          'Department',
          'Availability',
          'Assigned Projects',
          'Total Tasks',
          'Completed',
          'In Progress',
          'Pending',
          'Overdue',
          'Completion (%)',
        ],
        rows: data.teamRows.map((row) => [
          row.member.employeeId,
          row.member.name,
          row.member.role,
          row.member.department,
          row.member.availability,
          row.assignedProjectsCount,
          row.totalTasks,
          row.completedTasks,
          row.inProgressTasks,
          row.pendingTasks,
          row.overdueTasks,
          row.completionPct,
        ]),
      }
  }
}

export function ReportsPage({
  projects,
  tasks,
  milestones,
  expenses,
  budgetAdjustments,
  enrichedMaterials,
  stockTransactions,
  teamMembers,
  projectAssignments,
  siteReports,
  siteIssues,
  documents,
  todayIso,
  onOpenProjectDetails,
}: ReportsPageProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<'ALL' | string>('ALL')
  const [statusFilter, setStatusFilter] = useState<ReportStatusFilter>('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [activeCategory, setActiveCategory] = useState<ReportCategoryId>(
    'project-performance',
  )
  const [dateError, setDateError] = useState<string | null>(null)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [actionBanner, setActionBanner] = useState<string | null>(null)
  const [snapshot, setSnapshot] = useState<GeneratedReportSnapshot>(() => ({
    generatedAtLabel: formatCurrentEventTimestamp(),
    criteria: {
      projectId: 'ALL',
      statusFilter: 'All',
      dateFrom: '',
      dateTo: '',
      category: 'project-performance',
    },
    scopeLabel: 'All Active Projects · All Statuses · Full Timeline',
  }))

  const exportMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setExportMenuOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExportMenuOpen(false)
    }
    window.document.addEventListener('mousedown', handleOutside)
    window.document.addEventListener('keydown', handleEscape)
    return () => {
      window.document.removeEventListener('mousedown', handleOutside)
      window.document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const activeProjects = useMemo(
    () => projects.filter((p) => !p.archived),
    [projects],
  )

  const effectiveCriteria: ReportFilterCriteria = useMemo(
    () => ({
      projectId: selectedProjectId,
      statusFilter,
      dateFrom: dateError ? '' : dateFrom,
      dateTo: dateError ? '' : dateTo,
      category: activeCategory,
    }),
    [selectedProjectId, statusFilter, dateFrom, dateTo, dateError, activeCategory],
  )

  const reportData = useMemo(
    () =>
      computeCanonicalReportsData(
        {
          projects,
          tasks,
          milestones,
          expenses,
          enrichedMaterials,
          stockTransactions,
          teamMembers,
          projectAssignments,
          siteReports,
          siteIssues,
          documents,
          todayIso,
        },
        effectiveCriteria,
      ),
    [
      projects,
      tasks,
      milestones,
      expenses,
      enrichedMaterials,
      stockTransactions,
      teamMembers,
      projectAssignments,
      siteReports,
      siteIssues,
      documents,
      todayIso,
      effectiveCriteria,
    ],
  )

  const scopedBudgetAdjustments = useMemo(() => {
    const scopedIds = new Set(reportData.scopedProjects.map((p) => p.id))
    return budgetAdjustments.filter((adj) => scopedIds.has(adj.projectId))
  }, [budgetAdjustments, reportData.scopedProjects])

  const selectedProjectName = useMemo(() => {
    if (selectedProjectId === 'ALL') return 'All Active Projects'
    const match = projects.find((p) => p.id === selectedProjectId)
    return match ? `${match.id} · ${match.name}` : selectedProjectId
  }, [projects, selectedProjectId])

  const activeCategoryMeta =
    REPORT_CATEGORIES.find((item) => item.id === activeCategory) ??
    REPORT_CATEGORIES[0]

  const buildScopeSummaryText = () => {
    const datePart =
      dateFrom || dateTo
        ? `${dateFrom ? formatDisplayDate(dateFrom) : 'Start'} – ${dateTo ? formatDisplayDate(dateTo) : 'Present'}`
        : 'All Dates'
    return `${selectedProjectName} · ${statusFilter === 'All' ? 'All Statuses' : statusFilter} · ${datePart}`
  }

  const validateDates = (nextFrom: string, nextTo: string): boolean => {
    if (nextFrom && nextTo && nextFrom > nextTo) {
      setDateError('Start date cannot be later than end date.')
      return false
    }
    setDateError(null)
    return true
  }

  const handleGenerateReport = () => {
    if (!validateDates(dateFrom, dateTo)) return
    const nextSnapshot: GeneratedReportSnapshot = {
      generatedAtLabel: formatCurrentEventTimestamp(),
      criteria: { ...effectiveCriteria },
      scopeLabel: buildScopeSummaryText(),
    }
    setSnapshot(nextSnapshot)
    setActionBanner(
      reportData.scopedProjects.length === 0
        ? `Report generated (${nextSnapshot.generatedAtLabel}), but 0 active projects match the selected criteria.`
        : `Generated ${activeCategoryMeta.label} snapshot at ${nextSnapshot.generatedAtLabel} for ${nextSnapshot.scopeLabel}.`,
    )
  }

  const csvPayload = useMemo(
    () => buildCsvPayload(activeCategory, reportData),
    [activeCategory, reportData],
  )

  const handleExportCsv = () => {
    setExportMenuOpen(false)
    if (csvPayload.rows.length === 0) {
      setActionBanner('No matching rows available to export for this filter.')
      return
    }
    const projSlug =
      selectedProjectId === 'ALL'
        ? 'all-projects'
        : sanitizeFilenameSegment(selectedProjectId)
    const catSlug = sanitizeFilenameSegment(activeCategory)
    const filename = `buildwise-${catSlug}-${projSlug}-${todayIso}.csv`
    downloadCsvFile(filename, csvPayload.headers, csvPayload.rows)
    setActionBanner(
      `Exported ${csvPayload.rows.length} row(s) to ${filename}.`,
    )
  }

  const handlePrintReport = () => {
    setExportMenuOpen(false)
    window.print()
  }

  const hasFilters =
    selectedProjectId !== 'ALL' ||
    statusFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo)

  const handleClearFilters = () => {
    setSelectedProjectId('ALL')
    setStatusFilter('All')
    setDateFrom('')
    setDateTo('')
    setDateError(null)
    setActionBanner(null)
  }

  const { overview } = reportData

  return (
    <div className="space-y-4">
      {/* Dedicated Print Header (Visible only in Print / Save as PDF) */}
      <div className="hidden border-b border-[#E7ECF3] pb-4 print:block">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#215DE9]">
              BuildWise AI · Construction Operations Report
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#18213B]">
              {activeCategoryMeta.label}
            </h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Scope: {buildScopeSummaryText()}
            </p>
          </div>
          <div className="text-right text-xs text-[#64748B]">
            <p>Generated: {snapshot.generatedAtLabel}</p>
            <p>Export Mode: Browser Print / Save as PDF</p>
          </div>
        </div>
      </div>

      {/* Page Header & Action Controls */}
      <section className="surface-card p-4 sm:p-5 print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-[#18213B] sm:text-xl">
                Reports &amp; Analytics
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#AFC5FF]/65 bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#215DE9]">
                <BarChart3 className="h-3 w-3" />
                <span>Canonical Live Metrics</span>
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
              Understand project performance, monitor financial health and track
              construction operations through meaningful reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerateReport}
              className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Report</span>
            </button>

            <div ref={exportMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#18213B]"
              >
                <Download className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Export Report</span>
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="surface-card-elevated absolute right-0 top-10 z-30 w-60 overflow-hidden p-1.5 text-xs"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportCsv}
                    disabled={csvPayload.rows.length === 0}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#F0F4FF] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#215DE9]" />
                    <div>
                      <p className="font-semibold text-[#18213B]">
                        Export Table as CSV
                      </p>
                      <p className="text-[10px] text-[#64748B]">
                        Downloads filtered {activeCategoryMeta.shortLabel} rows ({csvPayload.rows.length})
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrintReport}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#F0F4FF]"
                  >
                    <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[#215DE9]" />
                    <div>
                      <p className="font-semibold text-[#18213B]">
                        Print / Save as PDF
                      </p>
                      <p className="text-[10px] text-[#64748B]">
                        Browser print dialog (client-side layout)
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#E7ECF3] pt-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label
              htmlFor="report-project-filter"
              className="mb-1 block text-[11px] font-medium text-[#64748B]"
            >
              Project
            </label>
            <select
              id="report-project-filter"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bw-input h-9 w-full px-2.5 py-1 text-xs"
            >
              <option value="ALL">
                All Active Projects ({activeProjects.length})
              </option>
              {activeProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.id} — {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="report-status-filter"
              className="mb-1 block text-[11px] font-medium text-[#64748B]"
            >
              Project Status
            </label>
            <select
              id="report-status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ReportStatusFilter)
              }
              className="bw-input h-9 w-full px-2.5 py-1 text-xs"
            >
              <option value="All">All Statuses</option>
              {ALL_PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="report-date-from"
              className="mb-1 block text-[11px] font-medium text-[#64748B]"
            >
              From Date
            </label>
            <input
              id="report-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                const next = e.target.value
                setDateFrom(next)
                validateDates(next, dateTo)
              }}
              className="bw-input h-9 w-full px-2.5 py-1 text-xs"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="report-date-to"
              className="mb-1 block text-[11px] font-medium text-[#64748B]"
            >
              To Date
            </label>
            <input
              id="report-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => {
                const next = e.target.value
                setDateTo(next)
                validateDates(dateFrom, next)
              }}
              className="bw-input h-9 w-full px-2.5 py-1 text-xs"
            />
          </div>

          <div className="flex items-end lg:col-span-1">
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                title="Reset filters"
                className="bw-btn-secondary inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 px-2.5 text-xs font-medium text-[#215DE9]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="lg:hidden">Reset</span>
              </button>
            )}
          </div>
        </div>

        {dateError && (
          <p className="mt-2 text-xs font-medium text-red-600">{dateError}</p>
        )}

        {actionBanner && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#AFC5FF]/65 bg-[#F0F4FF] px-3.5 py-2 text-xs text-[#18213B]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
              <span>{actionBanner}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* Report Overview — 5 Summary KPI Cards */}
      <section aria-label="Report overview metrics">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="surface-card p-4 print:shadow-none">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Total Projects
              </span>
              <FolderKanban className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[#18213B]">
              {overview.totalProjects}
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {reportData.archivedProjectsExcluded > 0
                ? `${reportData.archivedProjectsExcluded} archived project(s) excluded`
                : 'Active portfolio in scope'}
            </p>
          </div>

          <div className="surface-card p-4 print:shadow-none">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Overall Completion
              </span>
              <Activity className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[#215DE9]">
              {overview.overallBaselineCompletionPct}%
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              Tasks: {overview.overallTaskCompletionPct}% · Field:{' '}
              {overview.averageFieldReportedProgress === null
                ? 'N/A'
                : `${overview.averageFieldReportedProgress}%`}
            </p>
          </div>

          <div className="surface-card p-4 print:shadow-none">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Budget Utilization
              </span>
              <Wallet className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[#18213B]">
              {overview.budgetUtilizationPct.toFixed(1)}%
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {formatInrCompact(overview.totalBudgetSpent)} of{' '}
              {formatInrCompact(overview.totalBudgetAllocated)}
            </p>
          </div>

          <div className="surface-card p-4 print:shadow-none">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Completed Tasks
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-emerald-700">
              {overview.completedTasksCount}
              <span className="text-sm font-medium text-[#64748B]">
                /{overview.totalTasksCount}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {overview.overdueTasksCount} overdue task(s)
            </p>
          </div>

          <div className="surface-card p-4 print:shadow-none">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Open Site Issues
              </span>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-amber-800">
              {overview.openSiteIssuesCount}
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {overview.highSeverityOpenIssuesCount} High severity ·{' '}
              {overview.documentsInScopeCount} doc(s) in scope
            </p>
          </div>
        </div>
      </section>

      {/* Generated Report Scope & Data Lineage Summary */}
      <section className="surface-card px-4 py-3 text-xs print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[#18213B]">
            <Info className="h-4 w-4 shrink-0 text-[#215DE9]" />
            <span className="font-semibold">Report Summary:</span>
            <span className="text-[#64748B]">
              {activeCategoryMeta.label} · {buildScopeSummaryText()}
            </span>
            {scopedBudgetAdjustments.length > 0 && activeCategory === 'financial' && (
              <span className="rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                {scopedBudgetAdjustments.length} budget revision(s) reflected in allocated total
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Last snapshot: <strong className="text-[#18213B]">{snapshot.generatedAtLabel}</strong>
          </span>
        </div>
      </section>

      {/* Category Navigation Tabs */}
      <nav
        aria-label="Report categories"
        className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#E7ECF3] bg-white p-1.5 shadow-xs print:hidden"
      >
        {REPORT_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.id]
          const isActive = activeCategory === category.id
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#215DE9] font-semibold text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{category.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Empty Portfolio Guard */}
      {reportData.scopedProjects.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center p-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
            <BarChart3 className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-[#18213B]">
            No matching projects for this report filter
          </h3>
          <p className="mt-1 max-w-md text-xs text-[#64748B]">
            No active construction projects match the selected project and status filters. Adjust or reset filters to generate report analytics.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="bw-btn-secondary mt-4 inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#215DE9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Report Filters</span>
            </button>
          )}
        </div>
      ) : (
        <div>
          {activeCategory === 'project-performance' && (
            <ProjectPerformanceSection
              data={reportData}
              onOpenProjectDetails={onOpenProjectDetails}
            />
          )}
          {activeCategory === 'financial' && (
            <FinancialReportSection
              data={reportData}
              onOpenProjectDetails={onOpenProjectDetails}
            />
          )}
          {activeCategory === 'task-performance' && (
            <TaskPerformanceSection
              data={reportData}
              onOpenProjectDetails={onOpenProjectDetails}
            />
          )}
          {activeCategory === 'inventory' && (
            <InventoryReportSection
              data={reportData}
              onOpenProjectDetails={onOpenProjectDetails}
            />
          )}
          {activeCategory === 'site-progress' && (
            <SiteProgressReportSection
              data={reportData}
              onOpenProjectDetails={onOpenProjectDetails}
            />
          )}
          {activeCategory === 'team-performance' && (
            <TeamPerformanceSection data={reportData} />
          )}
        </div>
      )}
    </div>
  )
}

import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  Plus,
  RotateCcw,
  Search,
  TrendingUp,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { SiteIssueFormModal } from '../components/siteProgress/SiteIssueFormModal'
import { SiteIssuesSection } from '../components/siteProgress/SiteIssuesSection'
import { SiteProgressConfirmModal } from '../components/siteProgress/SiteProgressConfirmModal'
import { SiteProgressOverviewSection } from '../components/siteProgress/SiteProgressOverviewSection'
import { SiteReportDetailsModal } from '../components/siteProgress/SiteReportDetailsModal'
import { SiteReportFormModal } from '../components/siteProgress/SiteReportFormModal'
import { SiteReportsTable } from '../components/siteProgress/SiteReportsTable'
import { calculateSiteProgressKpis } from '../components/siteProgress/siteProgressUtils'
import type { Project } from '../types/project'
import type {
  SiteIssue,
  SiteIssueFormValues,
  SiteIssueStatus,
  SiteProgressReport,
  SiteProgressReportFormValues,
} from '../types/siteProgress'
import type { Task } from '../types/task'
import type { TeamMember } from '../types/team'

type ReportSortOption = 'newest' | 'oldest' | 'progress-desc'

interface SiteProgressPageProps {
  projects: Project[]
  reports: SiteProgressReport[]
  issues: SiteIssue[]
  tasks: Task[]
  teamMembers: TeamMember[]
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
  onCreateReport: (values: SiteProgressReportFormValues) => SiteProgressReport
  onEditReport: (reportId: string, values: SiteProgressReportFormValues) => void
  onDeleteReport: (reportId: string) => void
  onCreateIssue: (values: SiteIssueFormValues) => SiteIssue
  onEditIssue: (issueId: string, values: SiteIssueFormValues) => void
  onUpdateIssueStatus: (issueId: string, status: SiteIssueStatus) => void
  onDeleteIssue: (issueId: string) => void
}

export function SiteProgressPage({
  projects,
  reports,
  issues,
  tasks,
  teamMembers,
  globalSearchQuery,
  onOpenProjectDetails,
  onCreateReport,
  onEditReport,
  onDeleteReport,
  onCreateIssue,
  onEditIssue,
  onUpdateIssueStatus,
  onDeleteIssue,
}: SiteProgressPageProps) {
  const [localSearch, setLocalSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('All')
  const [memberFilter, setMemberFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState<ReportSortOption>('newest')

  const [reportFormState, setReportFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: SiteProgressReport | null
  }>({ isOpen: false, mode: 'create', target: null })

  const [issueFormState, setIssueFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: SiteIssue | null
  }>({ isOpen: false, mode: 'create', target: null })

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'report'; report: SiteProgressReport }
    | { kind: 'issue'; issue: SiteIssue }
    | null
  >(null)

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const kpis = useMemo(
    () => calculateSiteProgressKpis(reports, issues, projects),
    [reports, issues, projects],
  )

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredReports = useMemo(() => {
    const list = reports.filter((report) => {
      if (projectFilter !== 'All' && report.projectId !== projectFilter) {
        return false
      }
      if (memberFilter !== 'All' && report.preparedById !== memberFilter) {
        return false
      }
      if (dateFrom && report.reportDate < dateFrom) return false
      if (dateTo && report.reportDate > dateTo) return false
      if (combinedSearch) {
        const projName =
          projectMap.get(report.projectId)?.name.toLowerCase() ?? ''
        const authorName =
          memberMap.get(report.preparedById)?.name.toLowerCase() ?? ''
        const matches =
          report.id.toLowerCase().includes(combinedSearch) ||
          projName.includes(combinedSearch) ||
          authorName.includes(combinedSearch) ||
          report.workCompleted.toLowerCase().includes(combinedSearch)
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (
          a.reportDate.localeCompare(b.reportDate) || a.id.localeCompare(b.id)
        )
      }
      if (sortBy === 'progress-desc') {
        return (
          b.reportedProgress - a.reportedProgress ||
          b.reportDate.localeCompare(a.reportDate)
        )
      }
      return (
        b.reportDate.localeCompare(a.reportDate) || b.id.localeCompare(a.id)
      )
    })
  }, [
    reports,
    projectFilter,
    memberFilter,
    dateFrom,
    dateTo,
    combinedSearch,
    projectMap,
    memberMap,
    sortBy,
  ])

  const selectedReport = useMemo(
    () => reports.find((item) => item.id === selectedReportId) ?? null,
    [reports, selectedReportId],
  )
  const selectedReportRelatedTasks = useMemo(() => {
    if (!selectedReport) return []
    const taskSet = new Set(selectedReport.relatedTaskIds)
    return tasks.filter((task) => taskSet.has(task.id))
  }, [selectedReport, tasks])

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    projectFilter !== 'All' ||
    memberFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortBy !== 'newest'

  const handleClearFilters = () => {
    setLocalSearch('')
    setProjectFilter('All')
    setMemberFilter('All')
    setDateFrom('')
    setDateTo('')
    setSortBy('newest')
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-[#64748B] sm:text-sm">
          Monitor construction activities, record daily site updates and track project progress.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setIssueFormState({ isOpen: true, mode: 'create', target: null })
            }
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#18213B]"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
            <span>Report Issue</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setReportFormState({ isOpen: true, mode: 'create', target: null })
            }
            className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Daily Report</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="surface-card bg-gradient-to-br from-white via-[#F7F9FF] to-[#EEF2FF]/70 p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Total Site Reports
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <ClipboardCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.totalReports}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.totalPhotosCount} construction photo
            {kpis.totalPhotosCount === 1 ? '' : 's'} logged
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Projects Updated
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.projectsUpdated}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            of {kpis.activeProjectsTotal} active projects with site logs
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Average Reported Progress
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-800">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#215DE9]">
            {kpis.averageReportedProgress}%
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Mean latest completion across updated sites
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Open Site Issues
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.openIssuesCount}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.highSeverityOpenCount} high-severity pending resolution
          </p>
        </article>
      </section>

      {/* Site Progress Overview */}
      <SiteProgressOverviewSection
        projects={projects}
        reports={reports}
        issues={issues}
        teamMembers={teamMembers}
        onViewReport={(report) => setSelectedReportId(report.id)}
        onOpenProjectDetails={onOpenProjectDetails}
      />

      {/* Daily Site Reports Section */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-2 border-b border-[#E7ECF3] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Daily Site Reports ({filteredReports.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Complete chronological daily log of work completed, site photos, and reported field completion.
            </p>
          </div>
        </div>

        {/* Search & Combined Filters */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search reports..."
                aria-label="Search site reports"
                className="bw-input h-9 w-full pl-9 pr-8 text-xs"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-3">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter reports by project"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={memberFilter}
                onChange={(e) => setMemberFilter(e.target.value)}
                aria-label="Filter reports by reporting member"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Reporters</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ReportSortOption)}
                aria-label="Sort reports"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="progress-desc">Sort: Progress High–Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#64748B]">Date range:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Filter reports from date"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              />
              <span className="text-[#64748B]">to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Filter reports to date"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-8 cursor-pointer items-center gap-1 self-start rounded-xl px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <SiteReportsTable
            reports={filteredReports}
            projects={projects}
            teamMembers={teamMembers}
            issues={issues}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onViewDetails={(report) => setSelectedReportId(report.id)}
            onEditReport={(report) =>
              setReportFormState({ isOpen: true, mode: 'edit', target: report })
            }
            onRequestDelete={(report) =>
              setDeleteTarget({ kind: 'report', report })
            }
          />
        </div>
      </section>

      {/* Site Issues & Observations */}
      <SiteIssuesSection
        issues={issues}
        projects={projects}
        teamMembers={teamMembers}
        onCreateIssue={() =>
          setIssueFormState({ isOpen: true, mode: 'create', target: null })
        }
        onEditIssue={(issue) =>
          setIssueFormState({ isOpen: true, mode: 'edit', target: issue })
        }
        onUpdateIssueStatus={onUpdateIssueStatus}
        onRequestDeleteIssue={(issue) =>
          setDeleteTarget({ kind: 'issue', issue })
        }
      />

      {/* Modals */}
      <SiteReportFormModal
        isOpen={reportFormState.isOpen}
        mode={reportFormState.mode}
        initialReport={reportFormState.target}
        projects={projects}
        tasks={tasks}
        teamMembers={teamMembers}
        onClose={() =>
          setReportFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (reportFormState.mode === 'edit' && reportFormState.target) {
            onEditReport(reportFormState.target.id, values)
          } else {
            onCreateReport(values)
          }
          setReportFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      <SiteReportDetailsModal
        report={selectedReport}
        project={
          selectedReport ? (projectMap.get(selectedReport.projectId) ?? null) : null
        }
        preparedBy={
          selectedReport
            ? (memberMap.get(selectedReport.preparedById) ?? null)
            : null
        }
        relatedTasks={selectedReportRelatedTasks}
        onClose={() => setSelectedReportId(null)}
        onEdit={(report) =>
          setReportFormState({ isOpen: true, mode: 'edit', target: report })
        }
        onRequestDelete={(report) => setDeleteTarget({ kind: 'report', report })}
        onOpenProjectDetails={onOpenProjectDetails}
      />

      <SiteIssueFormModal
        isOpen={issueFormState.isOpen}
        mode={issueFormState.mode}
        initialIssue={issueFormState.target}
        projects={projects}
        teamMembers={teamMembers}
        onClose={() =>
          setIssueFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (issueFormState.mode === 'edit' && issueFormState.target) {
            onEditIssue(issueFormState.target.id, values)
          } else {
            onCreateIssue(values)
          }
          setIssueFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      <SiteProgressConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'report'
            ? 'Delete Daily Site Report'
            : 'Delete Site Issue'
        }
        description={
          deleteTarget?.kind === 'report'
            ? `Are you sure you want to delete report ${deleteTarget.report.id}? Attached report entries and session photo previews on this log will be removed.`
            : deleteTarget?.kind === 'issue'
              ? `Are you sure you want to delete site issue "${deleteTarget.issue.title}" (${deleteTarget.issue.id})?`
              : ''
        }
        confirmLabel={
          deleteTarget?.kind === 'report' ? 'Delete Report' : 'Delete Issue'
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          if (deleteTarget.kind === 'report') {
            if (selectedReportId === deleteTarget.report.id) {
              setSelectedReportId(null)
            }
            onDeleteReport(deleteTarget.report.id)
          } else {
            onDeleteIssue(deleteTarget.issue.id)
          }
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

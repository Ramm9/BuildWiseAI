import {
  AlertTriangle,
  Building2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Project } from '../../types/project'
import type {
  SiteIssue,
  SiteIssueSeverity,
  SiteIssueStatus,
} from '../../types/siteProgress'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  ALL_ISSUE_SEVERITIES,
  ALL_ISSUE_STATUSES,
  ISSUE_SEVERITY_BADGE_CLASS,
  ISSUE_STATUS_BADGE_CLASS,
  getIssueNotesLabel,
} from './siteProgressUtils'

interface SiteIssuesSectionProps {
  issues: SiteIssue[]
  projects: Project[]
  teamMembers: TeamMember[]
  hideProjectFilter?: boolean
  onCreateIssue: () => void
  onEditIssue: (issue: SiteIssue) => void
  onUpdateIssueStatus: (issueId: string, status: SiteIssueStatus) => void
  onRequestDeleteIssue: (issue: SiteIssue) => void
}

export function SiteIssuesSection({
  issues,
  projects,
  teamMembers,
  hideProjectFilter = false,
  onCreateIssue,
  onEditIssue,
  onUpdateIssueStatus,
  onRequestDeleteIssue,
}: SiteIssuesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [projectFilter, setProjectFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState<'All' | SiteIssueSeverity>(
    'All',
  )
  const [statusFilter, setStatusFilter] = useState<'All' | SiteIssueStatus>(
    'All',
  )

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return [...issues]
      .filter((issue) => {
        if (!hideProjectFilter && projectFilter !== 'All') {
          if (issue.projectId !== projectFilter) return false
        }
        if (severityFilter !== 'All' && issue.severity !== severityFilter) {
          return false
        }
        if (statusFilter !== 'All' && issue.status !== statusFilter) {
          return false
        }
        if (query) {
          const projectName =
            projectMap.get(issue.projectId)?.name.toLowerCase() ?? ''
          const reporterName =
            memberMap.get(issue.reportedById)?.name.toLowerCase() ?? ''
          const matches =
            issue.id.toLowerCase().includes(query) ||
            issue.title.toLowerCase().includes(query) ||
            issue.description.toLowerCase().includes(query) ||
            projectName.includes(query) ||
            reporterName.includes(query)
          if (!matches) return false
        }
        return true
      })
      .sort((a, b) => b.reportedDate.localeCompare(a.reportedDate))
  }, [
    issues,
    hideProjectFilter,
    projectFilter,
    severityFilter,
    statusFilter,
    searchQuery,
    projectMap,
    memberMap,
  ])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    (!hideProjectFilter && projectFilter !== 'All') ||
    severityFilter !== 'All' ||
    statusFilter !== 'All'

  const handleClearFilters = () => {
    setSearchQuery('')
    setProjectFilter('All')
    setSeverityFilter('All')
    setStatusFilter('All')
  }

  return (
    <section className="surface-card p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-[#E7ECF3] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#18213B]">
            Site Issues & Observations ({filteredIssues.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            Track field bottlenecks, safety inspections, material snags, and resolution progress.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateIssue}
          className="bw-btn-secondary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#215DE9]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Report Site Issue</span>
        </button>
      </div>

      {/* Filters */}
      <div className="mt-4 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div
            className={`relative sm:col-span-2 ${
              hideProjectFilter ? 'lg:col-span-6' : 'lg:col-span-4'
            }`}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues..."
              aria-label="Search site issues"
              className="bw-input h-9 w-full pl-9 pr-8 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear issue search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {!hideProjectFilter && (
            <div className="lg:col-span-3">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter issues by project"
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
          )}

          <div className={hideProjectFilter ? 'lg:col-span-3' : 'lg:col-span-2'}>
            <select
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(e.target.value as 'All' | SiteIssueSeverity)
              }
              aria-label="Filter issues by severity"
              className="bw-input h-9 w-full px-2.5 py-1 text-xs"
            >
              <option value="All">All Severities</option>
              {ALL_ISSUE_SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  Severity: {sev}
                </option>
              ))}
            </select>
          </div>

          <div className={hideProjectFilter ? 'lg:col-span-3' : 'lg:col-span-3'}>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | SiteIssueStatus)
                }
                aria-label="Filter issues by status"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Statuses</option>
                {ALL_ISSUE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    Status: {status}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  title="Clear issue filters"
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#E7ECF3] bg-white px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="mt-4 space-y-3">
        {filteredIssues.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF] px-4 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#18213B]">
              No site issues match your criteria
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#64748B]">
              {hasActiveFilters
                ? 'Reset filters to view all recorded site issues and observations.'
                : 'No field issues or observations have been logged yet.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const project = projectMap.get(issue.projectId)
            const reporter = memberMap.get(issue.reportedById)
            const assignee = issue.assignedMemberId
              ? memberMap.get(issue.assignedMemberId)
              : null
            const isHighOpen =
              issue.severity === 'High' && issue.status !== 'Resolved'

            return (
              <article
                key={issue.id}
                className={`rounded-2xl border bg-white p-4 transition-colors hover:bg-[#FAFBFD] ${
                  isHighOpen
                    ? 'border-red-200 border-l-4 border-l-red-500'
                    : 'border-[#E7ECF3]'
                }`}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#F0F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                        {issue.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${ISSUE_SEVERITY_BADGE_CLASS[issue.severity]}`}
                      >
                        {issue.severity === 'High' && (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        <span>{issue.severity} Severity</span>
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${ISSUE_STATUS_BADGE_CLASS[issue.status]}`}
                      >
                        {issue.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                        <Building2 className="h-3 w-3" />
                        <span>{project?.name ?? issue.projectId}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[#18213B]">
                      {issue.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#64748B]">
                      {issue.description}
                    </p>

                    {issue.resolutionNotes && (
                      <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-2 text-[11px] text-[#18213B]">
                        <strong className="font-semibold">
                          {getIssueNotesLabel(issue.status)}:
                        </strong>{' '}
                        {issue.resolutionNotes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-[#64748B]">
                      <span>
                        Reported {formatDisplayDate(issue.reportedDate)} by{' '}
                        <strong className="font-medium text-[#18213B]">
                          {reporter?.name ?? issue.reportedById}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="h-3 w-3 text-[#215DE9]" />
                        <span>
                          Assigned:{' '}
                          <strong className="font-medium text-[#18213B]">
                            {assignee?.name ?? 'Unassigned'}
                          </strong>
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Issue Quick Status & CRUD Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <select
                      value={issue.status}
                      onChange={(e) =>
                        onUpdateIssueStatus(
                          issue.id,
                          e.target.value as SiteIssueStatus,
                        )
                      }
                      aria-label={`Update status for issue ${issue.id}`}
                      className="bw-input h-8 w-auto min-w-[130px] px-2.5 py-1 text-xs font-medium text-[#18213B]"
                    >
                      {ALL_ISSUE_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditIssue(issue)}
                        aria-label={`Edit issue ${issue.id}`}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#E7ECF3] bg-white px-2.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteIssue(issue)}
                        aria-label={`Delete issue ${issue.id}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}

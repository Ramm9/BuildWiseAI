import {
  AlertTriangle,
  Building2,
  CalendarClock,
  Camera,
  CheckCircle2,
  Eye,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Project } from '../../types/project'
import type {
  SiteIssue,
  SitePhoto,
  SiteProgressReport,
} from '../../types/siteProgress'
import type { TeamMember } from '../../types/team'
import {
  STATUS_BADGE_CLASS,
  formatDisplayDate,
} from '../projects/projectStatusStyles'
import { SitePhotoLightboxModal } from './SitePhotoLightboxModal'
import {
  ISSUE_SEVERITY_BADGE_CLASS,
  ISSUE_STATUS_BADGE_CLASS,
  getLatestReportByProject,
} from './siteProgressUtils'

interface SiteProgressOverviewSectionProps {
  projects: Project[]
  reports: SiteProgressReport[]
  issues: SiteIssue[]
  teamMembers: TeamMember[]
  onViewReport: (report: SiteProgressReport) => void
  onOpenProjectDetails?: (projectId: string) => void
}

export function SiteProgressOverviewSection({
  projects,
  reports,
  issues,
  teamMembers,
  onViewReport,
  onOpenProjectDetails,
}: SiteProgressOverviewSectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [showAllProjects, setShowAllProjects] = useState(false)

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const latestByProject = useMemo(
    () => getLatestReportByProject(reports),
    [reports],
  )

  const sortedReports = useMemo(
    () =>
      [...reports].sort(
        (a, b) =>
          b.reportDate.localeCompare(a.reportDate) || b.id.localeCompare(a.id),
      ),
    [reports],
  )

  const recentPhotos = useMemo(() => {
    const items: Array<{
      photo: SitePhoto
      report: SiteProgressReport
      projectName: string
    }> = []
    for (const report of sortedReports) {
      const proj = projectMap.get(report.projectId)
      for (const photo of report.photos) {
        items.push({
          photo,
          report,
          projectName: proj?.name ?? report.projectId,
        })
      }
    }
    return items.slice(0, 6)
  }, [sortedReports, projectMap])

  const allProjectProgressRows = useMemo(() => {
    return projects
      .filter((project) => !project.archived)
      .map((project) => {
        const latestReport = latestByProject.get(project.id) ?? null
        const taskCompletionPct =
          project.totalTasks > 0
            ? Math.round((project.completedTasks / project.totalTasks) * 100)
            : 0
        return { project, latestReport, taskCompletionPct }
      })
      .sort((a, b) => {
        if (a.latestReport && b.latestReport) {
          return (
            b.latestReport.reportDate.localeCompare(a.latestReport.reportDate) ||
            b.latestReport.id.localeCompare(a.latestReport.id)
          )
        }
        if (a.latestReport) return -1
        if (b.latestReport) return 1
        return a.project.name.localeCompare(b.project.name)
      })
  }, [projects, latestByProject])

  const updatedProjectRows = useMemo(
    () => allProjectProgressRows.filter((row) => row.latestReport !== null),
    [allProjectProgressRows],
  )

  const avgReportedProgress = useMemo(() => {
    if (updatedProjectRows.length === 0) return 0
    const sum = updatedProjectRows.reduce(
      (acc, row) => acc + (row.latestReport?.reportedProgress ?? 0),
      0,
    )
    return Math.round(sum / updatedProjectRows.length)
  }, [updatedProjectRows])

  const displayedProjectRows = useMemo(() => {
    if (showAllProjects) return allProjectProgressRows
    if (updatedProjectRows.length > 0) return updatedProjectRows
    return allProjectProgressRows
  }, [showAllProjects, allProjectProgressRows, updatedProjectRows])

  const upcomingActivities = useMemo(() => {
    return sortedReports
      .filter((report) => Boolean(report.workPlannedNextDay.trim()))
      .slice(0, 4)
  }, [sortedReports])

  const openObservationsAndIssues = useMemo(() => {
    return issues
      .filter((issue) => issue.status !== 'Resolved')
      .sort((a, b) => {
        const weight = (sev: SiteIssue['severity']) =>
          sev === 'High' ? 3 : sev === 'Medium' ? 2 : 1
        return (
          weight(b.severity) - weight(a.severity) ||
          b.reportedDate.localeCompare(a.reportedDate)
        )
      })
      .slice(0, 4)
  }, [issues])

  return (
    <div className="space-y-4">
      {/* Row 1: Project-Wise Progress + Recent Updates Timeline */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <article className="surface-card p-4 sm:p-5 xl:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Project-Wise Progress Summary
              </h2>
              <p className="text-[11px] text-[#64748B]">
                {showAllProjects
                  ? `Showing all ${allProjectProgressRows.length} active projects`
                  : `${updatedProjectRows.length} of ${allProjectProgressRows.length} active projects updated`}{' '}
                · Avg field progress: {avgReportedProgress}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              {allProjectProgressRows.length > updatedProjectRows.length && (
                <button
                  type="button"
                  onClick={() => setShowAllProjects((prev) => !prev)}
                  className="cursor-pointer rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1 text-[11px] font-medium text-[#215DE9] hover:border-[#AFC5FF]"
                >
                  {showAllProjects
                    ? `Updated Only (${updatedProjectRows.length})`
                    : `View All (${allProjectProgressRows.length})`}
                </button>
              )}
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {displayedProjectRows.map(({ project, latestReport, taskCompletionPct }) => {
              const reportedPct = latestReport?.reportedProgress ?? null
              return (
                <div
                  key={project.id}
                  className="rounded-xl border border-[#E7ECF3] bg-white p-3 transition-colors hover:bg-[#F7F9FF]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {onOpenProjectDetails ? (
                        <button
                          type="button"
                          onClick={() => onOpenProjectDetails(project.id)}
                          className="cursor-pointer truncate text-left text-xs font-semibold text-[#18213B] hover:text-[#215DE9]"
                        >
                          {project.name}
                        </button>
                      ) : (
                        <span className="truncate text-xs font-semibold text-[#18213B]">
                          {project.name}
                        </span>
                      )}
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-semibold text-[#215DE9]">
                        Field:{' '}
                        {reportedPct !== null ? `${reportedPct}%` : 'No report'}
                      </span>
                      <span className="text-[#64748B]">
                        · Baseline {project.progress}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F0F4FF]">
                    <div
                      className="h-full rounded-full bg-[#215DE9]"
                      style={{
                        width: `${reportedPct !== null ? reportedPct : project.progress}%`,
                      }}
                    />
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#64748B]">
                    <span>
                      Task completion: {project.completedTasks}/{project.totalTasks}{' '}
                      ({taskCompletionPct}%)
                    </span>
                    {latestReport ? (
                      <button
                        type="button"
                        onClick={() => onViewReport(latestReport)}
                        className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                      >
                        {latestReport.id} ·{' '}
                        {formatDisplayDate(latestReport.reportDate)}
                      </button>
                    ) : (
                      <span>No field log yet</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        {/* Recent Site Updates Timeline */}
        <article className="surface-card p-4 sm:p-5 xl:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Recent Site Updates
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Latest daily site work logs from field engineers and supervisors
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {sortedReports.slice(0, 4).map((report) => {
              const proj = projectMap.get(report.projectId)
              const author = memberMap.get(report.preparedById)
              return (
                <div
                  key={report.id}
                  className="rounded-xl border border-[#E7ECF3] bg-white p-3 transition-colors hover:bg-[#F7F9FF]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewReport(report)}
                        className="cursor-pointer rounded-md bg-[#F0F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9] hover:underline"
                      >
                        {report.id}
                      </button>
                      <span className="text-xs font-semibold text-[#18213B]">
                        {proj?.name ?? report.projectId}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#64748B]">
                      {formatDisplayDate(report.reportDate)} ·{' '}
                      {report.reportedProgress}%
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {report.workCompleted}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>Submitted by {author?.name ?? report.preparedById}</span>
                    <button
                      type="button"
                      onClick={() => onViewReport(report)}
                      className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                    >
                      Inspect report →
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </article>
      </section>

      {/* Row 2: Recently Uploaded Photos + Upcoming Activities + Open Issues & Observations */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Recent Site Photos */}
        <article className="surface-card p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Recent Construction Photographs
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Visual inspection captures across active project sites
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Camera className="h-4 w-4" />
            </span>
          </div>

          {recentPhotos.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-4 py-8 text-center text-xs text-[#64748B]">
              No construction photographs uploaded yet. Attach site images when submitting a daily report.
            </div>
          ) : (
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              {recentPhotos.slice(0, 4).map((entry, idx) => (
                <button
                  key={entry.photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[#E7ECF3] bg-white text-left"
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden bg-[#EEF2FA]">
                    <img
                      src={entry.photo.url}
                      alt={entry.photo.caption || entry.photo.fileName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#18213B]/70 text-white">
                      <Eye className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <p className="truncate text-[11px] font-semibold text-[#18213B]">
                      {entry.projectName}
                    </p>
                    <p
                      className="mt-1 line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-[#64748B]"
                      title={entry.photo.caption || entry.photo.fileName}
                    >
                      {entry.photo.caption || entry.photo.fileName}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </article>

        {/* Upcoming Site Activities */}
        <article className="surface-card p-4 sm:p-5 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Upcoming Activities
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Next-day crew targets
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {upcomingActivities.length === 0 ? (
              <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-6 text-center text-xs text-[#64748B]">
                No upcoming activities recorded.
              </p>
            ) : (
              upcomingActivities.map((report) => {
                const proj = projectMap.get(report.projectId)
                return (
                  <div
                    key={report.id}
                    className="rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1 truncate text-[11px] font-semibold text-[#18213B]">
                        <Building2 className="h-3 w-3 shrink-0 text-[#215DE9]" />
                        <span className="truncate">
                          {proj?.name ?? report.projectId}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#64748B]">
                      {report.workPlannedNextDay}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </article>

        {/* Open Issues & Field Observations */}
        <article className="surface-card p-4 sm:p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Open Issues & Observations
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Priority bottlenecks requiring site follow-up
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {openObservationsAndIssues.length === 0 ? (
              <div className="rounded-xl border border-[#63D2A1]/40 bg-[#63D2A1]/15 px-3 py-6 text-center text-xs font-medium text-emerald-800">
                All site issues are currently resolved.
              </div>
            ) : (
              openObservationsAndIssues.map((issue) => {
                const proj = projectMap.get(issue.projectId)
                return (
                  <div
                    key={issue.id}
                    className={`rounded-xl border bg-white p-3 ${
                      issue.severity === 'High'
                        ? 'border-l-4 border-red-200 border-l-red-500'
                        : 'border-[#E7ECF3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#215DE9]">
                        {issue.id} · {proj?.name ?? issue.projectId}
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
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-[#18213B]">
                      {issue.title}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </article>
      </section>

      <SitePhotoLightboxModal
        photos={recentPhotos.slice(0, 4).map((item) => item.photo)}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  )
}

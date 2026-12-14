import {
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Plus,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Project } from '../../types/project'
import type {
  SiteIssue,
  SiteIssueFormValues,
  SiteIssueStatus,
  SitePhoto,
  SiteProgressReport,
  SiteProgressReportFormValues,
} from '../../types/siteProgress'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from './projectStatusStyles'
import { SiteIssueFormModal } from '../siteProgress/SiteIssueFormModal'
import { SiteIssuesSection } from '../siteProgress/SiteIssuesSection'
import { SitePhotoLightboxModal } from '../siteProgress/SitePhotoLightboxModal'
import { SiteProgressConfirmModal } from '../siteProgress/SiteProgressConfirmModal'
import { SiteReportDetailsModal } from '../siteProgress/SiteReportDetailsModal'
import { SiteReportFormModal } from '../siteProgress/SiteReportFormModal'
import { SiteReportsTable } from '../siteProgress/SiteReportsTable'

interface ProjectSiteUpdatesTabProps {
  project: Project
  allProjects: Project[]
  reports: SiteProgressReport[]
  issues: SiteIssue[]
  tasks: Task[]
  teamMembers: TeamMember[]
  onCreateReport: (values: SiteProgressReportFormValues) => SiteProgressReport
  onEditReport: (reportId: string, values: SiteProgressReportFormValues) => void
  onDeleteReport: (reportId: string) => void
  onCreateIssue: (values: SiteIssueFormValues) => SiteIssue
  onEditIssue: (issueId: string, values: SiteIssueFormValues) => void
  onUpdateIssueStatus: (issueId: string, status: SiteIssueStatus) => void
  onDeleteIssue: (issueId: string) => void
}

export function ProjectSiteUpdatesTab({
  project,
  allProjects,
  reports,
  issues,
  tasks,
  teamMembers,
  onCreateReport,
  onEditReport,
  onDeleteReport,
  onCreateIssue,
  onEditIssue,
  onUpdateIssueStatus,
  onDeleteIssue,
}: ProjectSiteUpdatesTabProps) {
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
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'report'; report: SiteProgressReport }
    | { kind: 'issue'; issue: SiteIssue }
    | null
  >(null)

  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const sortedReports = useMemo(
    () =>
      [...reports].sort(
        (a, b) =>
          b.reportDate.localeCompare(a.reportDate) || b.id.localeCompare(a.id),
      ),
    [reports],
  )

  const latestReport = sortedReports[0] ?? null

  const projectPhotos = useMemo(() => {
    const items: SitePhoto[] = []
    for (const report of sortedReports) {
      for (const photo of report.photos) {
        items.push(photo)
      }
    }
    return items
  }, [sortedReports])

  const openIssues = useMemo(
    () => issues.filter((issue) => issue.status !== 'Resolved'),
    [issues],
  )
  const highSeverityCount = openIssues.filter(
    (issue) => issue.severity === 'High',
  ).length

  const selectedReport = useMemo(
    () => reports.find((item) => item.id === selectedReportId) ?? null,
    [reports, selectedReportId],
  )

  const selectedReportRelatedTasks = useMemo(() => {
    if (!selectedReport) return []
    const set = new Set(selectedReport.relatedTaskIds)
    return tasks.filter((task) => set.has(task.id))
  }, [selectedReport, tasks])

  return (
    <div role="tabpanel" className="space-y-4">
      {/* Header + Preselected Report CTA */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Project Site Progress & Daily Updates
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Daily field reports, photos, upcoming activities, and issues scoped to{' '}
              {project.name} ({project.id}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setIssueFormState({ isOpen: true, mode: 'create', target: null })
              }
              className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              <span>Report Issue</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setReportFormState({
                  isOpen: true,
                  mode: 'create',
                  target: null,
                })
              }
              className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium"
            >
              <Plus className="h-4 w-4" />
              <span>Add Daily Report</span>
            </button>
          </div>
        </div>

        {/* Project Progress Summary Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Field-Reported Progress
              </span>
              <TrendingUp className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#215DE9]">
              {latestReport ? `${latestReport.reportedProgress}%` : '—'}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Baseline project progress: {project.progress}%
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Daily Reports
              </span>
              <ClipboardCheck className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {sortedReports.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {latestReport
                ? `Last updated ${formatDisplayDate(latestReport.reportDate)}`
                : 'No field logs recorded'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Site Photographs
              </span>
              <Camera className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {projectPhotos.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Visual progress snapshots
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Open Site Issues
              </span>
              <AlertTriangle className="h-4 w-4 text-amber-700" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {openIssues.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {highSeverityCount} high-severity pending
            </p>
          </div>
        </div>
      </section>

      {/* Latest Work Completed + Upcoming Activities + Photo Gallery */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="surface-card space-y-3 p-4 sm:p-5 xl:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#18213B]">
              Latest Work Completed & Next-Day Plan
            </h3>
            {latestReport && (
              <button
                type="button"
                onClick={() => setSelectedReportId(latestReport.id)}
                className="cursor-pointer text-xs font-medium text-[#215DE9] hover:underline"
              >
                {latestReport.id}
              </button>
            )}
          </div>

          {!latestReport ? (
            <div className="rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-4 py-8 text-center text-xs text-[#64748B]">
              No site progress updates recorded yet for {project.name}. Click Add Daily Report to begin.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    Work Completed ({formatDisplayDate(latestReport.reportDate)})
                  </span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {latestReport.workCompleted}
                </p>
              </div>

              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#215DE9]" />
                  <span>Upcoming Site Activities</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {latestReport.workPlannedNextDay ||
                    'No upcoming activities specified in the latest report.'}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="surface-card p-4 sm:p-5 xl:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#18213B]">
                Project Site Photographs ({projectPhotos.length})
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Inspection captures attached to {project.name} daily reports
              </p>
            </div>
            <Camera className="h-4 w-4 text-[#215DE9]" />
          </div>

          {projectPhotos.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-4 py-10 text-center text-xs text-[#64748B]">
              No construction photos attached to this project yet.
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {projectPhotos.slice(0, 6).map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[#E7ECF3] bg-white text-left"
                >
                  <div className="relative h-24 w-full shrink-0 overflow-hidden bg-[#EEF2FA]">
                    <img
                      src={photo.url}
                      alt={photo.caption || photo.fileName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#18213B]/70 text-white">
                      <Eye className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-2.5">
                    <p
                      className="line-clamp-2 min-h-[2rem] text-[11px] font-medium leading-snug text-[#18213B]"
                      title={photo.caption || photo.fileName}
                    >
                      {photo.caption || photo.fileName}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Report History Table */}
      <section className="surface-card p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#18213B]">
              Daily Report History ({sortedReports.length})
            </h3>
            <p className="text-[11px] text-[#64748B]">
              All field reports recorded for {project.name}
            </p>
          </div>
        </div>

        <SiteReportsTable
          reports={sortedReports}
          projects={allProjects}
          teamMembers={teamMembers}
          issues={issues}
          hideProjectColumn
          onViewDetails={(report) => setSelectedReportId(report.id)}
          onEditReport={(report) =>
            setReportFormState({ isOpen: true, mode: 'edit', target: report })
          }
          onRequestDelete={(report) =>
            setDeleteTarget({ kind: 'report', report })
          }
        />
      </section>

      {/* Project-Scoped Issues */}
      <SiteIssuesSection
        issues={issues}
        projects={allProjects}
        teamMembers={teamMembers}
        hideProjectFilter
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

      {/* Modals (preselected to current project) */}
      <SiteReportFormModal
        isOpen={reportFormState.isOpen}
        mode={reportFormState.mode}
        initialReport={reportFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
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
        project={project}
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
      />

      <SiteIssueFormModal
        isOpen={issueFormState.isOpen}
        mode={issueFormState.mode}
        initialIssue={issueFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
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

      <SitePhotoLightboxModal
        photos={projectPhotos}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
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
            ? `Delete report ${deleteTarget.report.id} from ${project.name}? Attached entries and browser preview photos on this report will be removed.`
            : deleteTarget?.kind === 'issue'
              ? `Delete site issue "${deleteTarget.issue.title}" (${deleteTarget.issue.id})?`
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

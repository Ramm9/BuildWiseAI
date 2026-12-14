import {
  AlertTriangle,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Project } from '../../types/project'
import type { SiteProgressReport } from '../../types/siteProgress'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import {
  STATUS_BADGE_CLASS,
  formatDisplayDate,
} from '../projects/projectStatusStyles'
import { TASK_STATUS_BADGE_CLASS } from '../tasks/taskStatusStyles'
import { TeamAvatar } from '../team/TeamAvatar'
import { SitePhotoLightboxModal } from './SitePhotoLightboxModal'
import { formatFileSizeKb } from './siteProgressUtils'

interface SiteReportDetailsModalProps {
  report: SiteProgressReport | null
  project: Project | null
  preparedBy: TeamMember | null
  relatedTasks: Task[]
  onClose: () => void
  onEdit: (report: SiteProgressReport) => void
  onRequestDelete: (report: SiteProgressReport) => void
  onOpenProjectDetails?: (projectId: string) => void
}

export function SiteReportDetailsModal({
  report,
  project,
  preparedBy,
  relatedTasks,
  onClose,
  onEdit,
  onRequestDelete,
  onOpenProjectDetails,
}: SiteReportDetailsModalProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!report) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && lightboxIndex === null) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [report, lightboxIndex, onClose])

  if (!report) return null

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-report-details-title"
      >
        <div
          onClick={(event) => event.stopPropagation()}
          className="surface-card-elevated flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[18px]"
        >
          {/* Header */}
          <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-[#E7ECF3] bg-[#F0F4FF] px-2.5 py-0.5 text-xs font-semibold text-[#215DE9]">
                  {report.id}
                </span>
                {project && (
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                  >
                    {project.status}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDisplayDate(report.reportDate)}</span>
                </span>
              </div>
              <h2
                id="site-report-details-title"
                className="mt-1.5 text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {project?.name ?? report.projectId} — Daily Site Report
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close report details"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Metadata & Progress Banner */}
            <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-[#E7ECF3] bg-[#FAFBFD] p-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                {preparedBy ? (
                  <TeamAvatar
                    name={preparedBy.name}
                    initials={preparedBy.initials}
                    avatarColor={preparedBy.avatarColor}
                    imageUrl={preparedBy.profileImageUrl}
                    size="md"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#215DE9] text-xs font-semibold text-white">
                    BW
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Prepared By
                  </p>
                  <p className="truncate text-xs font-semibold text-[#18213B]">
                    {preparedBy?.name ?? report.preparedById}
                  </p>
                  {preparedBy && (
                    <p className="truncate text-[11px] text-[#64748B]">
                      {preparedBy.role} · {preparedBy.department}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#64748B]">
                    Reported Field Progress
                  </span>
                  <span className="font-semibold text-[#215DE9]">
                    {report.reportedProgress}%
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#E7ECF3]">
                  <div
                    className="h-full rounded-full bg-[#215DE9]"
                    style={{ width: `${report.reportedProgress}%` }}
                  />
                </div>
                {project && (
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <span>
                      Project Baseline: {project.progress}%
                    </span>
                    {onOpenProjectDetails && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          onOpenProjectDetails(project.id)
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#215DE9] hover:underline"
                      >
                        <Building2 className="h-3 w-3" />
                        <span>Open Project</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Work Completed & Planned */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section className="rounded-xl border border-[#E7ECF3] bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Work Completed</span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {report.workCompleted}
                </p>
              </section>

              <section className="rounded-xl border border-[#E7ECF3] bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                  <ClipboardCheck className="h-3.5 w-3.5 text-[#215DE9]" />
                  <span>Work Planned for Next Day</span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {report.workPlannedNextDay || 'No next-day activities logged.'}
                </p>
              </section>
            </div>

            {/* Site Observations & Issues/Delays */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section className="rounded-xl border border-[#E7ECF3] bg-white p-4">
                <h3 className="text-xs font-semibold text-[#18213B]">
                  Site Observations
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {report.observationsSummary || 'No site observations recorded.'}
                </p>
                {report.observations.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-[#E7ECF3] pt-2.5">
                    {report.observations.map((obs) => (
                      <div
                        key={obs.id}
                        className="rounded-lg bg-[#F7F9FF] px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="font-semibold text-[#215DE9]">
                          [{obs.category}]
                        </span>{' '}
                        <span className="text-[#18213B]">{obs.summary}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-[#E7ECF3] bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  <span>Issues or Delays</span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {report.issuesOrDelays || 'No delays reported during shift.'}
                </p>
              </section>
            </div>

            {/* Related Tasks */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Related Tasks ({relatedTasks.length})
              </h3>
              {relatedTasks.length === 0 ? (
                <p className="mt-2 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-3 text-xs text-[#64748B]">
                  No specific tasks linked to this daily site report.
                </p>
              ) : (
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {relatedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#18213B]">
                          {task.id} · {task.title}
                        </p>
                        <p className="truncate text-[11px] text-[#64748B]">
                          {task.assigneeName}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${TASK_STATUS_BADGE_CLASS[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Uploaded Photographs Gallery */}
            <section>
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  <Camera className="h-3.5 w-3.5 text-[#215DE9]" />
                  <span>Uploaded Photographs ({report.photos.length})</span>
                </h3>
                {report.photos.some((photo) =>
                  photo.url.startsWith('data:'),
                ) && (
                  <span className="text-[11px] text-[#64748B]">
                    Session browser preview
                  </span>
                )}
              </div>

              {report.photos.length === 0 ? (
                <div className="mt-2 rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-4 py-6 text-center text-xs text-[#64748B]">
                  No photographs attached to this daily site report.
                </div>
              ) : (
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {report.photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[#E7ECF3] bg-white text-left transition-shadow hover:shadow-md"
                    >
                      <div className="relative h-36 w-full shrink-0 overflow-hidden bg-[#EEF2FA]">
                        <img
                          src={photo.url}
                          alt={photo.caption || photo.fileName}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#18213B]/75 px-2 py-0.5 text-[10px] font-medium text-white">
                          <Eye className="h-3 w-3" />
                          <span>View</span>
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-2.5">
                        <p className="line-clamp-2 min-h-[2rem] text-xs font-medium leading-snug text-[#18213B]">
                          {photo.caption || photo.fileName}
                        </p>
                        <p className="mt-1 text-[10px] text-[#64748B]">
                          {photo.uploadedAt} · {formatFileSizeKb(photo.sizeBytes)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Footer Actions */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={() => onRequestDelete(report)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Report</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onEdit(report)
                }}
                className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <SitePhotoLightboxModal
        photos={report.photos}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  )
}

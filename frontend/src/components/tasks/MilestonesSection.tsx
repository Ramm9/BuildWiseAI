import {
  Calendar,
  Pencil,
  Plus,
  Target,
  Trash2,
} from 'lucide-react'
import type { Project } from '../../types/project'
import type {
  Milestone,
  MilestoneStatus,
  Task,
} from '../../types/task'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  ALL_MILESTONE_STATUSES,
  TASK_MILESTONE_STATUS_BADGE,
  getMilestoneSyncNotice,
  getMilestoneTaskSummary,
} from './taskStatusStyles'

interface MilestonesSectionProps {
  milestones: Milestone[]
  tasks: Task[]
  projects: Project[]
  title?: string
  subtitle?: string
  showProjectBadge?: boolean
  onCreateMilestone: () => void
  onEditMilestone: (milestone: Milestone) => void
  onUpdateMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus,
  ) => void
  onDeleteMilestone: (milestone: Milestone) => void
}

export function MilestonesSection({
  milestones,
  tasks,
  projects,
  title = 'Project Milestones',
  subtitle = 'Track key construction stage gates, target dates, and associated task completion.',
  showProjectBadge = true,
  onCreateMilestone,
  onEditMilestone,
  onUpdateMilestoneStatus,
  onDeleteMilestone,
}: MilestonesSectionProps) {
  const projectMap = new Map(projects.map((p) => [p.id, p]))
  const sortedMilestones = [...milestones].sort((a, b) =>
    a.targetDate.localeCompare(b.targetDate),
  )

  return (
    <section aria-label="Milestones management" className="surface-card p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
            <Target className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#18213B]">
                {title}
              </h3>
              <span className="rounded-full bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                {sortedMilestones.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateMilestone}
          className="bw-btn-secondary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5 text-[#215DE9]" />
          <span>Add Milestone</span>
        </button>
      </div>

      {/* Timeline / List Cards */}
      {sortedMilestones.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF]/60 p-8 text-center">
          <Target className="h-6 w-6 text-[#215DE9]" />
          <p className="mt-2.5 text-sm font-semibold text-[#18213B]">
            No milestones configured
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#64748B]">
            Add a milestone with a target date to organize construction phases and measure task readiness.
          </p>
          <button
            type="button"
            onClick={onCreateMilestone}
            className="bw-btn-primary mt-4 inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Milestone</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {sortedMilestones.map((milestone) => {
            const project = projectMap.get(milestone.projectId)
            const summary = getMilestoneTaskSummary(milestone, tasks)
            const syncNotice = getMilestoneSyncNotice(milestone, summary)
            const progressBarColor =
              summary.hasLinkedTasks && summary.completionPercentage === 100
                ? 'bg-[#63D2A1]'
                : summary.hasLinkedTasks && summary.completionPercentage > 0
                  ? 'bg-[#215DE9]'
                  : 'bg-[#CBD5E1]'

            return (
              <article
                key={milestone.id}
                className="rounded-xl border border-[#E7ECF3] bg-white p-4 transition-colors duration-150 hover:border-[#AFC5FF]"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TASK_MILESTONE_STATUS_BADGE[milestone.status]}`}
                      >
                        Stage: {milestone.status}
                      </span>
                      {showProjectBadge && project && (
                        <span className="rounded-lg bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                          {project.name} ({project.id})
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                        <Calendar className="h-3 w-3 text-[#215DE9]" />
                        <span>
                          Target: {formatDisplayDate(milestone.targetDate)}
                        </span>
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-semibold text-[#18213B]">
                      {milestone.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {milestone.description}
                    </p>
                  </div>

                  {/* Right side metrics & actions */}
                  <div className="flex flex-col gap-2.5 lg:w-80 lg:shrink-0">
                    <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-[#64748B]">
                          Task Progress (Auto)
                        </span>
                        <span className="font-semibold text-[#18213B]">
                          {summary.hasLinkedTasks
                            ? `${summary.completionPercentage}% (${summary.completed}/${summary.total})`
                            : 'No linked tasks'}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                        <div
                          className={`h-full rounded-full ${progressBarColor}`}
                          style={{
                            width: `${summary.hasLinkedTasks ? summary.completionPercentage : 0}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#64748B]">
                        <span>
                          {summary.hasLinkedTasks
                            ? `${summary.completed} completed · ${summary.inProgress} in progress · ${summary.pending} pending`
                            : 'Link tasks to compute completion'}
                        </span>
                        <span>Lead: {milestone.ownerName}</span>
                      </div>

                      {syncNotice && (
                        <div
                          className={`mt-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[10px] font-medium ${
                            syncNotice.kind === 'ready_to_complete'
                              ? 'bg-[#63D2A1]/20 text-emerald-900'
                              : syncNotice.kind === 'open_tasks_with_completed_status'
                                ? 'bg-[#FECE0A]/25 text-amber-900'
                                : 'bg-[#F0F4FF] text-[#215DE9]'
                          }`}
                        >
                          <span>{syncNotice.message}</span>
                          {syncNotice.kind === 'ready_to_complete' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateMilestoneStatus(
                                  milestone.id,
                                  'Completed',
                                )
                              }
                              className="cursor-pointer font-semibold underline hover:text-emerald-950"
                            >
                              Mark Completed
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        <span>Stage:</span>
                        <select
                          value={milestone.status}
                          aria-label={`Manual milestone status for ${milestone.name}`}
                          onChange={(e) =>
                            onUpdateMilestoneStatus(
                              milestone.id,
                              e.target.value as MilestoneStatus,
                            )
                          }
                          className="bw-input h-8 w-auto min-w-[116px] px-2.5 py-1 text-[11px] font-medium"
                        >
                          {ALL_MILESTONE_STATUSES.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={() => onEditMilestone(milestone)}
                        aria-label={`Edit milestone ${milestone.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-[#64748B] hover:border-[#AFC5FF] hover:text-[#215DE9]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteMilestone(milestone)}
                        aria-label={`Delete milestone ${milestone.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

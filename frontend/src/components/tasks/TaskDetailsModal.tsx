import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FolderPlus,
  Pencil,
  RefreshCw,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import type { Project } from '../../types/project'
import type {
  Milestone,
  Task,
  TaskActivityType,
  TaskStatus,
} from '../../types/task'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  ALL_TASK_STATUSES,
  TASK_MILESTONE_STATUS_BADGE,
  TASK_PRIORITY_BADGE_CLASS,
  TASK_PRIORITY_DOT_CLASS,
  TASK_STATUS_BADGE_CLASS,
  type MilestoneTaskSummary,
  isTaskOverdue,
} from './taskStatusStyles'

interface TaskDetailsModalProps {
  task: Task | null
  project: Project | null
  milestone: Milestone | null
  milestoneSummary?: MilestoneTaskSummary | null
  todayIso: string
  onClose: () => void
  onEdit: (task: Task) => void
  onUpdateStatus: (taskId: string, status: TaskStatus) => void
  onDelete: (task: Task) => void
  onOpenProject?: (projectId: string) => void
}

function ActivityBadgeIcon({ type }: { type: TaskActivityType }) {
  switch (type) {
    case 'status_changed':
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#63D2A1]/20 text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
      )
    case 'milestone_linked':
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
          <Target className="h-3.5 w-3.5" />
        </span>
      )
    case 'updated':
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FECE0A]/25 text-amber-900">
          <RefreshCw className="h-3.5 w-3.5" />
        </span>
      )
    case 'created':
    default:
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF0FA] text-[#4338CA]">
          <FolderPlus className="h-3.5 w-3.5" />
        </span>
      )
  }
}

export function TaskDetailsModal({
  task,
  project,
  milestone,
  milestoneSummary = null,
  todayIso,
  onClose,
  onEdit,
  onUpdateStatus,
  onDelete,
  onOpenProject,
}: TaskDetailsModalProps) {
  useEffect(() => {
    if (!task) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [task, onClose])

  if (!task) return null

  const overdue = isTaskOverdue(task, todayIso)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-details-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#F0F4FF] px-2.5 py-0.5 text-xs font-semibold text-[#215DE9]">
                {task.id}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TASK_STATUS_BADGE_CLASS[task.status]}`}
              >
                {task.status}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TASK_PRIORITY_BADGE_CLASS[task.priority]}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${TASK_PRIORITY_DOT_CLASS[task.priority]}`}
                />
                <span>{task.priority} Priority</span>
              </span>
              {overdue && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                  <AlertTriangle className="h-3 w-3" />
                  <span>Overdue</span>
                </span>
              )}
            </div>

            <h2
              id="task-details-modal-title"
              className="mt-2 text-base font-semibold text-[#18213B] sm:text-lg"
            >
              {task.title}
            </h2>

            {project && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <Building2 className="h-3.5 w-3.5 text-[#215DE9]" />
                {onOpenProject ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenProject(project.id)
                    }}
                    className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                  >
                    {project.name} ({project.id})
                  </button>
                ) : (
                  <span className="font-medium text-[#18213B]">
                    {project.name} ({project.id})
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Task Scope & Description
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#18213B] sm:text-sm">
              {task.description || 'No additional description provided.'}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-4 sm:grid-cols-2">
            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Assigned Team Member
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${task.assigneeColor}`}
                >
                  {task.assigneeInitials}
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#18213B]">
                    {task.assigneeName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {task.assigneeRole}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Associated Milestone
              </span>
              {milestone ? (
                <div className="mt-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#18213B]">
                      {milestone.name}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${TASK_MILESTONE_STATUS_BADGE[milestone.status]}`}
                    >
                      Stage: {milestone.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Target: {formatDisplayDate(milestone.targetDate)}
                    {milestoneSummary && milestoneSummary.hasLinkedTasks
                      ? ` · Tasks: ${milestoneSummary.completed}/${milestoneSummary.total} (${milestoneSummary.completionPercentage}%)`
                      : ''}
                  </p>
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-[#64748B]">
                  No milestone linked
                </p>
              )}
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Start Date
              </span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{formatDisplayDate(task.startDate)}</span>
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Due Date
              </span>
              <p
                className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${
                  overdue ? 'text-red-600' : 'text-[#18213B]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {formatDisplayDate(task.dueDate)}
                  {overdue ? ' (Past due)' : ''}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Status Update Controls */}
          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#18213B]">
              Quick Status Update
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ALL_TASK_STATUSES.map((statusOption) => {
                const isCurrent = task.status === statusOption
                return (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => onUpdateStatus(task.id, statusOption)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#215DE9] text-white shadow-xs'
                        : 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B] hover:border-[#AFC5FF] hover:text-[#18213B]'
                    }`}
                  >
                    {statusOption}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Task Activity History */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Task Activity History
            </h3>
            <div className="mt-2.5 space-y-2.5">
              {task.activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 rounded-xl border border-[#E7ECF3] bg-white p-3"
                >
                  <ActivityBadgeIcon type={activity.type} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#18213B]">
                        {activity.title}
                      </p>
                      <span className="text-[11px] text-[#64748B]">
                        {activity.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {activity.description}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-[#18213B]">
                      {activity.actor}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Task</span>
          </button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="bw-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Task</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

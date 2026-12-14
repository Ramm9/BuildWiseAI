import type {
  Milestone,
  MilestoneStatus,
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/task'

export const ALL_TASK_STATUSES: readonly TaskStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
]

export const ALL_TASK_PRIORITIES: readonly TaskPriority[] = [
  'Low',
  'Medium',
  'High',
]

export const ALL_MILESTONE_STATUSES: readonly MilestoneStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
]

export const TASK_STATUS_BADGE_CLASS: Record<TaskStatus, string> = {
  Pending: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  'In Progress': 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  Completed: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
}

export const TASK_PRIORITY_BADGE_CLASS: Record<TaskPriority, string> = {
  Low: 'border border-[#E7ECF3] bg-white text-[#64748B]',
  Medium: 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  High: 'border border-red-200 bg-red-50 text-red-700',
}

export const TASK_PRIORITY_DOT_CLASS: Record<TaskPriority, string> = {
  Low: 'bg-[#64748B]',
  Medium: 'bg-[#FECE0A]',
  High: 'bg-red-500',
}

export const TASK_MILESTONE_STATUS_BADGE: Record<MilestoneStatus, string> = {
  Pending: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  'In Progress': 'border border-[#AFC5FF]/60 bg-[#F0F4FF] text-[#215DE9]',
  Completed: 'border border-[#63D2A1]/40 bg-[#63D2A1]/20 text-emerald-800',
}

export function getTodayLocalIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatCurrentEventTimestamp(): string {
  const now = new Date()
  const datePart = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(now)
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now)
  return `${datePart} · ${timePart}`
}

export function addDaysIsoDate(isoDate: string, days: number): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  parsed.setUTCDate(parsed.getUTCDate() + days)
  const year = parsed.getUTCFullYear()
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0')
  const day = String(parsed.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isTaskOverdue(
  task: Pick<Task, 'dueDate' | 'status'>,
  todayIso: string,
): boolean {
  return Boolean(task.dueDate) && task.dueDate < todayIso && task.status !== 'Completed'
}

export function getPriorityWeight(priority: TaskPriority): number {
  switch (priority) {
    case 'High':
      return 3
    case 'Medium':
      return 2
    case 'Low':
    default:
      return 1
  }
}

export interface MilestoneTaskSummary {
  total: number
  completed: number
  inProgress: number
  pending: number
  remaining: number
  hasLinkedTasks: boolean
  completionPercentage: number
}

export interface MilestoneSyncNotice {
  kind:
    | 'ready_to_complete'
    | 'open_tasks_with_completed_status'
    | 'active_tasks_with_pending_status'
  message: string
}

export function getMilestoneTaskSummary(
  milestone: Milestone,
  tasks: Task[],
): MilestoneTaskSummary {
  const linked = tasks.filter((item) => item.milestoneId === milestone.id)
  const total = linked.length
  const completed = linked.filter((item) => item.status === 'Completed').length
  const inProgress = linked.filter(
    (item) => item.status === 'In Progress',
  ).length
  const pending = total - completed - inProgress
  const remaining = total - completed
  const hasLinkedTasks = total > 0

  // Completion percentage is strictly derived from linked tasks so manual milestone
  // status changes never fabricate fake task completion percentages.
  const completionPercentage = hasLinkedTasks
    ? Math.round((completed / total) * 100)
    : 0

  return {
    total,
    completed,
    inProgress,
    pending,
    remaining,
    hasLinkedTasks,
    completionPercentage,
  }
}

export function getMilestoneSyncNotice(
  milestone: Milestone,
  summary: MilestoneTaskSummary,
): MilestoneSyncNotice | null {
  if (!summary.hasLinkedTasks) return null

  if (summary.completed === summary.total && milestone.status !== 'Completed') {
    return {
      kind: 'ready_to_complete',
      message: 'All linked tasks are completed',
    }
  }

  if (summary.remaining > 0 && milestone.status === 'Completed') {
    return {
      kind: 'open_tasks_with_completed_status',
      message: `${summary.remaining} linked task${summary.remaining === 1 ? '' : 's'} still open`,
    }
  }

  if (
    milestone.status === 'Pending' &&
    (summary.completed > 0 || summary.inProgress > 0)
  ) {
    return {
      kind: 'active_tasks_with_pending_status',
      message: 'Linked tasks underway while stage status is Pending',
    }
  }

  return null
}

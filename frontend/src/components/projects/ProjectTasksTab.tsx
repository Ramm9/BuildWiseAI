import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Project } from '../../types/project'
import type {
  Milestone,
  MilestoneFormValues,
  MilestoneStatus,
  Task,
  TaskFormValues,
  TaskPriority,
  TaskStatus,
  TeamMemberOption,
} from '../../types/task'
import { DeleteEntityConfirmModal } from '../tasks/DeleteEntityConfirmModal'
import { MilestoneFormModal } from '../tasks/MilestoneFormModal'
import { MilestonesSection } from '../tasks/MilestonesSection'
import { TaskDetailsModal } from '../tasks/TaskDetailsModal'
import { TaskFormModal } from '../tasks/TaskFormModal'
import { TasksTable } from '../tasks/TasksTable'
import {
  ALL_TASK_PRIORITIES,
  ALL_TASK_STATUSES,
  getMilestoneTaskSummary,
  isTaskOverdue,
} from '../tasks/taskStatusStyles'

interface ProjectTasksTabProps {
  project: Project
  allProjects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  teamMembers: TeamMemberOption[]
  todayIso: string
  onCreateTask: (values: TaskFormValues) => Task
  onEditTask: (taskId: string, values: TaskFormValues) => void
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void
  onDeleteTask: (taskId: string) => void
  onCreateMilestone: (values: MilestoneFormValues) => Milestone
  onEditMilestone: (milestoneId: string, values: MilestoneFormValues) => void
  onUpdateMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus,
  ) => void
  onDeleteMilestone: (milestoneId: string) => void
}

export function ProjectTasksTab({
  project,
  allProjects,
  tasks,
  milestones,
  teamMembers,
  todayIso,
  onCreateTask,
  onEditTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onCreateMilestone,
  onEditMilestone,
  onUpdateMilestoneStatus,
  onDeleteMilestone,
}: ProjectTasksTabProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<
    'All' | TaskStatus | 'Overdue'
  >('All')
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>(
    'All',
  )
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [taskFormState, setTaskFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Task | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [milestoneFormState, setMilestoneFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Milestone | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'task'; task: Task }
    | { type: 'milestone'; milestone: Milestone }
    | null
  >(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const summary = useMemo(() => {
    const completed = tasks.filter((item) => item.status === 'Completed').length
    const inProgress = tasks.filter(
      (item) => item.status === 'In Progress',
    ).length
    const overdue = tasks.filter((item) =>
      isTaskOverdue(item, todayIso),
    ).length
    return { total: tasks.length, completed, inProgress, overdue }
  }, [tasks, todayIso])

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks
      .filter((task) => {
        if (statusFilter === 'Overdue') {
          if (!isTaskOverdue(task, todayIso)) return false
        } else if (statusFilter !== 'All' && task.status !== statusFilter) {
          return false
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false
        }
        if (query) {
          const matchesQuery =
            task.title.toLowerCase().includes(query) ||
            task.id.toLowerCase().includes(query) ||
            task.assigneeName.toLowerCase().includes(query)
          if (!matchesQuery) return false
        }
        return true
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  }, [tasks, statusFilter, priorityFilter, search, todayIso])

  const hasActiveFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All'

  const milestoneMap = useMemo(
    () => new Map(milestones.map((m) => [m.id, m])),
    [milestones],
  )

  const selectedTask = selectedTaskId
    ? tasks.find((item) => item.id === selectedTaskId) ?? null
    : null

  return (
    <div role="tabpanel" className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Project Task Summary + Filter Header */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
                <CheckSquare className="h-4 w-4" />
              </span>
              <h3 className="text-base font-semibold text-[#18213B]">
                Project Tasks
              </h3>
              <span className="rounded-full bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                {summary.total} total
              </span>
              <span className="rounded-full bg-[#63D2A1]/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                {summary.completed} completed
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                <Clock className="h-3 w-3 text-[#215DE9]" />
                {summary.inProgress} in progress
              </span>
              {summary.overdue > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                  <AlertTriangle className="h-3 w-3" />
                  {summary.overdue} overdue
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Tasks below stay synchronized across {project.name} and the global Tasks & Milestones view.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setTaskFormState({ isOpen: true, mode: 'create', target: null })
            }
            className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Task</span>
          </button>
        </div>

        {/* Filters Row */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search project tasks"
              className="bw-input w-full py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'All' | TaskStatus | 'Overdue',
                )
              }
              aria-label="Filter project tasks by status"
              className="bw-input w-full px-3 py-2 text-xs"
            >
              <option value="All">All Statuses</option>
              {ALL_TASK_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
              <option value="Overdue">Overdue Only</option>
            </select>
          </div>

          <div className="flex gap-2 sm:col-span-3">
            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'All' | TaskPriority)
              }
              aria-label="Filter project tasks by priority"
              className="bw-input min-w-0 flex-1 px-3 py-2 text-xs"
            >
              <option value="All">All Priorities</option>
              {ALL_TASK_PRIORITIES.map((priorityOption) => (
                <option key={priorityOption} value={priorityOption}>
                  {priorityOption} Priority
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('All')
                  setPriorityFilter('All')
                }}
                aria-label="Clear project task filters"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E7ECF3] bg-white px-2.5 text-[#215DE9] hover:bg-[#F7F9FF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Shared Project-Scoped Table */}
        <div className="mt-4">
          <TasksTable
            tasks={filteredTasks}
            projects={allProjects}
            milestones={milestones}
            todayIso={todayIso}
            hideProjectColumn
            hasActiveFilters={hasActiveFilters}
            onClearFilters={() => {
              setSearch('')
              setStatusFilter('All')
              setPriorityFilter('All')
            }}
            onCreateTask={() =>
              setTaskFormState({ isOpen: true, mode: 'create', target: null })
            }
            onViewTaskDetails={(task) => setSelectedTaskId(task.id)}
            onEditTask={(task) =>
              setTaskFormState({ isOpen: true, mode: 'edit', target: task })
            }
            onUpdateTaskStatus={(taskId, status) => {
              onUpdateTaskStatus(taskId, status)
              setFeedback(`Task ${taskId} marked ${status}.`)
            }}
            onDeleteTask={(task) => setDeleteTarget({ type: 'task', task })}
          />
        </div>
      </section>

      {/* Associated Project Milestones */}
      <MilestonesSection
        milestones={milestones}
        tasks={tasks}
        projects={allProjects}
        title="Associated Milestones"
        subtitle={`Stage gates and completion progress linked directly to ${project.name}.`}
        showProjectBadge={false}
        onCreateMilestone={() =>
          setMilestoneFormState({ isOpen: true, mode: 'create', target: null })
        }
        onEditMilestone={(milestone) =>
          setMilestoneFormState({
            isOpen: true,
            mode: 'edit',
            target: milestone,
          })
        }
        onUpdateMilestoneStatus={(milestoneId, status) => {
          onUpdateMilestoneStatus(milestoneId, status)
          setFeedback(`Milestone status updated to ${status}.`)
        }}
        onDeleteMilestone={(milestone) =>
          setDeleteTarget({ type: 'milestone', milestone })
        }
      />

      {/* Task Details Modal */}
      <TaskDetailsModal
        task={selectedTask}
        project={project}
        milestone={
          selectedTask?.milestoneId
            ? (milestoneMap.get(selectedTask.milestoneId) ?? null)
            : null
        }
        milestoneSummary={
          selectedTask?.milestoneId && milestoneMap.get(selectedTask.milestoneId)
            ? getMilestoneTaskSummary(
                milestoneMap.get(selectedTask.milestoneId)!,
                tasks,
              )
            : null
        }
        todayIso={todayIso}
        onClose={() => setSelectedTaskId(null)}
        onEdit={(task) => {
          setSelectedTaskId(null)
          setTaskFormState({ isOpen: true, mode: 'edit', target: task })
        }}
        onUpdateStatus={(taskId, status) => {
          onUpdateTaskStatus(taskId, status)
          setFeedback(`Task ${taskId} marked ${status}.`)
        }}
        onDelete={(task) => setDeleteTarget({ type: 'task', task })}
      />

      {/* Create / Edit Task Modal (Pre-scoped to current project) */}
      <TaskFormModal
        isOpen={taskFormState.isOpen}
        mode={taskFormState.mode}
        initialTask={taskFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
        milestones={milestones}
        teamMembers={teamMembers}
        onClose={() =>
          setTaskFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (taskFormState.mode === 'create') {
            const created = onCreateTask(values)
            setFeedback(`Task "${created.title}" (${created.id}) created.`)
          } else if (taskFormState.target) {
            onEditTask(taskFormState.target.id, values)
            setFeedback(`Updated task "${values.title}".`)
          }
          setTaskFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      {/* Create / Edit Milestone Modal (Pre-scoped to current project) */}
      <MilestoneFormModal
        isOpen={milestoneFormState.isOpen}
        mode={milestoneFormState.mode}
        initialMilestone={milestoneFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
        teamMembers={teamMembers}
        associatedTasks={
          milestoneFormState.target
            ? tasks.filter(
                (item) => item.milestoneId === milestoneFormState.target?.id,
              )
            : []
        }
        onClose={() =>
          setMilestoneFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (milestoneFormState.mode === 'create') {
            const created = onCreateMilestone(values)
            setFeedback(`Milestone "${created.name}" created.`)
          } else if (milestoneFormState.target) {
            onEditMilestone(milestoneFormState.target.id, values)
            setFeedback(`Updated milestone "${values.name}".`)
          }
          setMilestoneFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      {/* Delete Confirmation */}
      <DeleteEntityConfirmModal
        isOpen={Boolean(deleteTarget)}
        entityType={deleteTarget?.type ?? 'task'}
        entityTitle={
          deleteTarget?.type === 'task'
            ? deleteTarget.task.title
            : deleteTarget?.milestone.name ?? ''
        }
        entityId={
          deleteTarget?.type === 'task' ? deleteTarget.task.id : undefined
        }
        linkedTaskCount={
          deleteTarget?.type === 'milestone'
            ? tasks.filter(
                (item) => item.milestoneId === deleteTarget.milestone.id,
              ).length
            : 0
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          if (deleteTarget.type === 'task') {
            onDeleteTask(deleteTarget.task.id)
            if (selectedTaskId === deleteTarget.task.id) {
              setSelectedTaskId(null)
            }
            setFeedback(
              `Deleted task "${deleteTarget.task.title}" (${deleteTarget.task.id}).`,
            )
          } else {
            onDeleteMilestone(deleteTarget.milestone.id)
            setFeedback(
              `Deleted milestone "${deleteTarget.milestone.name}".`,
            )
          }
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

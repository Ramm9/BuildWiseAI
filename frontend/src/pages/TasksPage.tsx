import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  ListChecks,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { DeleteEntityConfirmModal } from '../components/tasks/DeleteEntityConfirmModal'
import { MilestoneFormModal } from '../components/tasks/MilestoneFormModal'
import { MilestonesSection } from '../components/tasks/MilestonesSection'
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal'
import { TaskFormModal } from '../components/tasks/TaskFormModal'
import { TasksTable } from '../components/tasks/TasksTable'
import {
  ALL_TASK_PRIORITIES,
  ALL_TASK_STATUSES,
  addDaysIsoDate,
  getMilestoneTaskSummary,
  getPriorityWeight,
  isTaskOverdue,
} from '../components/tasks/taskStatusStyles'
import type { Project } from '../types/project'
import type {
  Milestone,
  MilestoneFormValues,
  MilestoneStatus,
  Task,
  TaskFormValues,
  TaskPriority,
  TaskStatus,
  TeamMemberOption,
} from '../types/task'

type DueDateFilterOption = 'All' | 'Overdue' | 'Today' | 'Next7Days' | 'Later'
type TaskStatusFilterOption = 'All' | TaskStatus | 'Overdue'
type TaskSortOption =
  | 'due-asc'
  | 'due-desc'
  | 'priority-desc'
  | 'priority-asc'

interface TasksPageProps {
  projects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  teamMembers: TeamMemberOption[]
  todayIso: string
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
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

export function TasksPage({
  projects,
  tasks,
  milestones,
  teamMembers,
  todayIso,
  globalSearchQuery,
  onOpenProjectDetails,
  onCreateTask,
  onEditTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onCreateMilestone,
  onEditMilestone,
  onUpdateMilestoneStatus,
  onDeleteMilestone,
}: TasksPageProps) {
  const [localSearch, setLocalSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] =
    useState<TaskStatusFilterOption>('All')
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>(
    'All',
  )
  const [assigneeFilter, setAssigneeFilter] = useState<string>('All')
  const [dueDateFilter, setDueDateFilter] =
    useState<DueDateFilterOption>('All')
  const [sortBy, setSortBy] = useState<TaskSortOption>('due-asc')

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
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((item) => item.status === 'Completed').length
    const inProgress = tasks.filter(
      (item) => item.status === 'In Progress',
    ).length
    const overdue = tasks.filter((item) =>
      isTaskOverdue(item, todayIso),
    ).length

    return { total, completed, inProgress, overdue }
  }, [tasks, todayIso])

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  )
  const milestoneMap = useMemo(
    () => new Map(milestones.map((m) => [m.id, m])),
    [milestones],
  )

  const next7DaysIso = useMemo(() => addDaysIsoDate(todayIso, 7), [todayIso])
  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredTasks = useMemo(() => {
    const list = tasks.filter((task) => {
      if (projectFilter !== 'All' && task.projectId !== projectFilter) {
        return false
      }
      if (statusFilter === 'Overdue') {
        if (!isTaskOverdue(task, todayIso)) return false
      } else if (statusFilter !== 'All' && task.status !== statusFilter) {
        return false
      }
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
        return false
      }
      if (assigneeFilter !== 'All' && task.assigneeId !== assigneeFilter) {
        return false
      }
      if (dueDateFilter === 'Overdue' && !isTaskOverdue(task, todayIso)) {
        return false
      }
      if (dueDateFilter === 'Today' && task.dueDate !== todayIso) {
        return false
      }
      if (
        dueDateFilter === 'Next7Days' &&
        (task.dueDate < todayIso || task.dueDate > next7DaysIso)
      ) {
        return false
      }
      if (dueDateFilter === 'Later' && task.dueDate <= next7DaysIso) {
        return false
      }

      if (combinedSearch) {
        const projectName =
          projectMap.get(task.projectId)?.name.toLowerCase() ?? ''
        const matchesQuery =
          task.title.toLowerCase().includes(combinedSearch) ||
          task.id.toLowerCase().includes(combinedSearch) ||
          task.assigneeName.toLowerCase().includes(combinedSearch) ||
          projectName.includes(combinedSearch)
        if (!matchesQuery) return false
      }

      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'due-desc':
          return b.dueDate.localeCompare(a.dueDate)
        case 'priority-desc': {
          const diff =
            getPriorityWeight(b.priority) - getPriorityWeight(a.priority)
          return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate)
        }
        case 'priority-asc': {
          const diff =
            getPriorityWeight(a.priority) - getPriorityWeight(b.priority)
          return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate)
        }
        case 'due-asc':
        default:
          return a.dueDate.localeCompare(b.dueDate)
      }
    })
  }, [
    tasks,
    projectFilter,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    dueDateFilter,
    todayIso,
    next7DaysIso,
    combinedSearch,
    projectMap,
    sortBy,
  ])

  const visibleMilestones = useMemo(() => {
    if (projectFilter === 'All') return milestones
    return milestones.filter((item) => item.projectId === projectFilter)
  }, [milestones, projectFilter])

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    projectFilter !== 'All' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    assigneeFilter !== 'All' ||
    dueDateFilter !== 'All' ||
    sortBy !== 'due-asc'

  const handleClearFilters = () => {
    setLocalSearch('')
    setProjectFilter('All')
    setStatusFilter('All')
    setPriorityFilter('All')
    setAssigneeFilter('All')
    setDueDateFilter('All')
    setSortBy('due-asc')
  }

  const selectedTask = selectedTaskId
    ? tasks.find((item) => item.id === selectedTaskId) ?? null
    : null

  const activeProjectsForFilter = projects.filter((p) => !p.archived)

  const handleTaskFormSubmit = (values: TaskFormValues) => {
    if (taskFormState.mode === 'create') {
      const created = onCreateTask(values)
      setFeedbackMessage(
        `Task "${created.title}" (${created.id}) created and assigned to ${created.assigneeName}.`,
      )
    } else if (taskFormState.target) {
      onEditTask(taskFormState.target.id, values)
      setFeedbackMessage(
        `Updated task "${values.title}" (${taskFormState.target.id}).`,
      )
    }
    setTaskFormState({ isOpen: false, mode: 'create', target: null })
  }

  const handleMilestoneFormSubmit = (values: MilestoneFormValues) => {
    if (milestoneFormState.mode === 'create') {
      const created = onCreateMilestone(values)
      setFeedbackMessage(
        `Milestone "${created.name}" created with target date ${created.targetDate}.`,
      )
    } else if (milestoneFormState.target) {
      onEditMilestone(milestoneFormState.target.id, values)
      setFeedbackMessage(`Updated milestone "${values.name}".`)
    }
    setMilestoneFormState({ isOpen: false, mode: 'create', target: null })
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    if (deleteTarget.type === 'task') {
      onDeleteTask(deleteTarget.task.id)
      if (selectedTaskId === deleteTarget.task.id) {
        setSelectedTaskId(null)
      }
      setFeedbackMessage(
        `Deleted task "${deleteTarget.task.title}" (${deleteTarget.task.id}).`,
      )
    } else {
      onDeleteMilestone(deleteTarget.milestone.id)
      setFeedbackMessage(
        `Deleted milestone "${deleteTarget.milestone.name}".`,
      )
    }
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#18213B] sm:text-2xl">
            Tasks & Milestones
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            Plan construction activities, assign responsibilities and track project deadlines.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setTaskFormState({ isOpen: true, mode: 'create', target: null })
          }
          className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Create Task</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Statistics Cards Row */}
      <section
        aria-label="Task portfolio statistics"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div
          className="surface-card p-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Total Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <ListChecks className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.total).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Scheduled across {activeProjectsForFilter.length} active sites
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Completed Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.completed).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {stats.total > 0
              ? `${Math.round((stats.completed / stats.total) * 100)}% completion rate`
              : 'No tasks recorded yet'}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              In Progress Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.inProgress).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Active execution on site crews
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Overdue Tasks
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.overdue).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Past due date & pending closure
          </p>
        </div>
      </section>

      {/* Search & Combined Filters */}
      <section aria-label="Task filters" className="surface-card p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="bw-input w-full py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter by project"
              className="bw-input w-full px-3 py-2 text-xs"
            >
              <option value="All">All Projects</option>
              {activeProjectsForFilter.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as TaskStatusFilterOption)
              }
              aria-label="Filter by task status"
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

          <div className="lg:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'All' | TaskPriority)
              }
              aria-label="Filter by priority"
              className="bw-input w-full px-3 py-2 text-xs"
            >
              <option value="All">All Priorities</option>
              {ALL_TASK_PRIORITIES.map((priorityOption) => (
                <option key={priorityOption} value={priorityOption}>
                  {priorityOption} Priority
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignee + Due date + Sort + Clear row */}
        <div className="mt-2.5 flex flex-col gap-2.5 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="text-[#64748B]">
              Showing{' '}
              <strong className="font-semibold text-[#18213B]">
                {filteredTasks.length}
              </strong>{' '}
              task{filteredTasks.length === 1 ? '' : 's'}
            </span>

            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Filter by assigned team member"
              className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
            >
              <option value="All">All Assignees</option>
              {teamMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>

            <select
              value={dueDateFilter}
              onChange={(e) =>
                setDueDateFilter(e.target.value as DueDateFilterOption)
              }
              aria-label="Filter by due date"
              className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
            >
              <option value="All">Due Date: Any</option>
              <option value="Overdue">Due Date: Overdue</option>
              <option value="Today">Due Date: Today</option>
              <option value="Next7Days">Due Date: Next 7 Days</option>
              <option value="Later">Due Date: Later</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
              aria-label="Sort tasks"
              className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
            >
              <option value="due-asc">Sort: Due Date (Earliest)</option>
              <option value="due-desc">Sort: Due Date (Latest)</option>
              <option value="priority-desc">Sort: Priority (High to Low)</option>
              <option value="priority-asc">Sort: Priority (Low to High)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex cursor-pointer items-center gap-1 self-start rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] transition-colors hover:bg-[#F0F4FF] sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Tasks Table Card */}
      <section aria-label="Tasks table" className="surface-card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <CheckSquare className="h-4 w-4" />
            </span>
            <h3 className="text-base font-semibold text-[#18213B]">
              All Tasks
            </h3>
          </div>
          {stats.overdue > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
              <AlertTriangle className="h-3 w-3" />
              <span>{stats.overdue} overdue need attention</span>
            </span>
          )}
        </div>

        <TasksTable
          tasks={filteredTasks}
          projects={projects}
          milestones={milestones}
          todayIso={todayIso}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onCreateTask={() =>
            setTaskFormState({ isOpen: true, mode: 'create', target: null })
          }
          onViewTaskDetails={(task) => setSelectedTaskId(task.id)}
          onEditTask={(task) =>
            setTaskFormState({ isOpen: true, mode: 'edit', target: task })
          }
          onUpdateTaskStatus={(taskId, nextStatus) => {
            onUpdateTaskStatus(taskId, nextStatus)
            setFeedbackMessage(`Task ${taskId} updated to ${nextStatus}.`)
          }}
          onDeleteTask={(task) => setDeleteTarget({ type: 'task', task })}
          onOpenProjectDetails={onOpenProjectDetails}
        />
      </section>

      {/* Milestones Management Section */}
      <MilestonesSection
        milestones={visibleMilestones}
        tasks={tasks}
        projects={projects}
        title={
          projectFilter === 'All'
            ? 'Milestones Management'
            : `Milestones — ${projectMap.get(projectFilter)?.name ?? projectFilter}`
        }
        onCreateMilestone={() =>
          setMilestoneFormState({
            isOpen: true,
            mode: 'create',
            target: null,
          })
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
          setFeedbackMessage(`Milestone status updated to ${status}.`)
        }}
        onDeleteMilestone={(milestone) =>
          setDeleteTarget({ type: 'milestone', milestone })
        }
      />

      {/* Task Details Modal */}
      <TaskDetailsModal
        task={selectedTask}
        project={
          selectedTask ? (projectMap.get(selectedTask.projectId) ?? null) : null
        }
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
        onUpdateStatus={(taskId, nextStatus) => {
          onUpdateTaskStatus(taskId, nextStatus)
          setFeedbackMessage(`Task ${taskId} marked ${nextStatus}.`)
        }}
        onDelete={(task) => setDeleteTarget({ type: 'task', task })}
        onOpenProject={onOpenProjectDetails}
      />

      {/* Create / Edit Task Modal */}
      <TaskFormModal
        isOpen={taskFormState.isOpen}
        mode={taskFormState.mode}
        initialTask={taskFormState.target}
        projects={projects}
        milestones={milestones}
        teamMembers={teamMembers}
        onClose={() =>
          setTaskFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={handleTaskFormSubmit}
      />

      {/* Create / Edit Milestone Modal */}
      <MilestoneFormModal
        isOpen={milestoneFormState.isOpen}
        mode={milestoneFormState.mode}
        initialMilestone={milestoneFormState.target}
        fixedProjectId={
          milestoneFormState.mode === 'create' && projectFilter !== 'All'
            ? projectFilter
            : null
        }
        projects={projects}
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
        onSubmit={handleMilestoneFormSubmit}
      />

      {/* Delete Confirmation Dialog */}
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
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

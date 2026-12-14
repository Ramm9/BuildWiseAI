import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../types/project'
import type { Milestone, Task, TaskStatus } from '../../types/task'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import {
  ALL_TASK_STATUSES,
  TASK_PRIORITY_BADGE_CLASS,
  TASK_PRIORITY_DOT_CLASS,
  TASK_STATUS_BADGE_CLASS,
  isTaskOverdue,
} from './taskStatusStyles'

interface TasksTableProps {
  tasks: Task[]
  projects: Project[]
  milestones: Milestone[]
  todayIso: string
  hideProjectColumn?: boolean
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onCreateTask?: () => void
  onViewTaskDetails: (task: Task) => void
  onEditTask: (task: Task) => void
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void
  onDeleteTask: (task: Task) => void
  onOpenProjectDetails?: (projectId: string) => void
}

export function TasksTable({
  tasks,
  projects,
  milestones,
  todayIso,
  hideProjectColumn = false,
  hasActiveFilters = false,
  onClearFilters,
  onCreateTask,
  onViewTaskDetails,
  onEditTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onOpenProjectDetails,
}: TasksTableProps) {
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openMenuTaskId) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpenMenuTaskId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuTaskId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openMenuTaskId])

  const projectMap = new Map(projects.map((p) => [p.id, p]))
  const milestoneMap = new Map(milestones.map((m) => [m.id, m]))
  const totalCols = hideProjectColumn ? 8 : 9

  return (
    <div ref={containerRef} className="overflow-x-auto">
      <table className="w-full min-w-[960px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
            <th className={`${STICKY_COL1_BASE['100']} py-2.5 pl-3 pr-2 sm:z-20`}>
              Task ID
            </th>
            <th
              className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['100']}`}
            >
              Task Name
            </th>
            {!hideProjectColumn && <th className="px-3 py-2.5">Project</th>}
            <th className="px-3 py-2.5">Assigned To</th>
            <th className="px-3 py-2.5">Priority</th>
            <th className="px-3 py-2.5">Start Date</th>
            <th className="px-3 py-2.5">Due Date</th>
            <th className="px-3 py-2.5">Status</th>
            <th className={`${STICKY_ACTIONS_BASE} py-2.5 pl-2 pr-3 text-right sm:z-20`}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
          {tasks.length === 0 ? (
            <tr>
              <td colSpan={totalCols} className="py-12 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
                    <CheckSquare className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#18213B]">
                    {hasActiveFilters
                      ? 'No tasks match your active filters'
                      : 'No tasks created yet'}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Try adjusting or clearing your filters to view matching work items.'
                      : 'Add a task to start tracking execution deadlines and milestone progress.'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {hasActiveFilters && onClearFilters && (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
                      >
                        Clear Filters
                      </button>
                    )}
                    {onCreateTask && (
                      <button
                        type="button"
                        onClick={onCreateTask}
                        className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Create Task</span>
                      </button>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            tasks.map((task, index) => {
              const project = projectMap.get(task.projectId)
              const milestone = task.milestoneId
                ? milestoneMap.get(task.milestoneId)
                : undefined
              const overdue = isTaskOverdue(task, todayIso)
              const isMenuOpen = openMenuTaskId === task.id
              const openMenuUpward =
                tasks.length >= 3 && index >= tasks.length - 2
              const surface = getStickyRowSurface(overdue ? 'alert' : 'default')

              return (
                <tr
                  key={task.id}
                  className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                >
                  <td
                    className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['100']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewTaskDetails(task)}
                      className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                    >
                      {task.id}
                    </button>
                  </td>

                  <td
                    className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-3 sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewTaskDetails(task)}
                      className="group w-full min-w-0 cursor-pointer text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="line-clamp-2 font-semibold text-[#18213B] group-hover:text-[#215DE9]">
                          {task.title}
                        </span>
                      </div>
                      {milestone && (
                        <span className="mt-0.5 block truncate text-[11px] text-[#64748B]">
                          Milestone: {milestone.name}
                        </span>
                      )}
                    </button>
                  </td>

                  {!hideProjectColumn && (
                    <td className="whitespace-nowrap px-3 py-3">
                      {project ? (
                        onOpenProjectDetails ? (
                          <button
                            type="button"
                            onClick={() => onOpenProjectDetails(project.id)}
                            className="cursor-pointer text-left font-medium text-[#18213B] hover:text-[#215DE9]"
                          >
                            <span className="block">{project.name}</span>
                            <span className="text-[11px] font-normal text-[#64748B]">
                              {project.id}
                            </span>
                          </button>
                        ) : (
                          <div>
                            <span className="block font-medium text-[#18213B]">
                              {project.name}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {project.id}
                            </span>
                          </div>
                        )
                      ) : (
                        <span className="text-[#64748B]">{task.projectId}</span>
                      )}
                    </td>
                  )}

                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${task.assigneeColor}`}
                      >
                        {task.assigneeInitials}
                      </span>
                      <div>
                        <span className="block font-medium text-[#18213B]">
                          {task.assigneeName}
                        </span>
                        <span className="block text-[10px] text-[#64748B]">
                          {task.assigneeRole}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TASK_PRIORITY_BADGE_CLASS[task.priority]}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${TASK_PRIORITY_DOT_CLASS[task.priority]}`}
                      />
                      <span>{task.priority}</span>
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                    {formatDisplayDate(task.startDate)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="flex flex-col">
                      <span
                        className={`font-medium ${
                          overdue ? 'text-red-600' : 'text-[#18213B]'
                        }`}
                      >
                        {formatDisplayDate(task.dueDate)}
                      </span>
                      {overdue && (
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-red-600">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Overdue</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TASK_STATUS_BADGE_CLASS[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </td>

                  <td className={getStickyActionsCellClass(surface.stickyBg, isMenuOpen)}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuTaskId((prev) =>
                          prev === task.id ? null : task.id,
                        )
                      }
                      aria-label={`Actions for ${task.title}`}
                      aria-expanded={isMenuOpen}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors duration-150 hover:bg-[#F0F4FF] hover:text-[#18213B]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className={`surface-card-elevated absolute right-3 z-30 w-48 rounded-[12px] p-1.5 text-left ${
                          openMenuUpward ? 'bottom-10' : 'top-10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuTaskId(null)
                            onViewTaskDetails(task)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuTaskId(null)
                            onEditTask(task)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          <span>Edit Task</span>
                        </button>

                        <div className="my-1 border-t border-[#E7ECF3]" />

                        {ALL_TASK_STATUSES.filter(
                          (statusOption) => statusOption !== task.status,
                        ).map((statusOption) => (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() => {
                              setOpenMenuTaskId(null)
                              onUpdateTaskStatus(task.id, statusOption)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                          >
                            {statusOption === 'Completed' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 text-[#215DE9]" />
                            )}
                            <span>Mark {statusOption}</span>
                          </button>
                        ))}

                        <div className="my-1 border-t border-[#E7ECF3]" />

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuTaskId(null)
                            onDeleteTask(task)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Task</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

import { AlertCircle, Calendar, CheckSquare, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { Project } from '../../types/project'
import type {
  Milestone,
  Task,
  TaskFormValues,
  TaskPriority,
  TaskStatus,
  TeamMemberOption,
} from '../../types/task'
import { ALL_TASK_PRIORITIES, ALL_TASK_STATUSES } from './taskStatusStyles'

interface TaskFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialTask?: Task | null
  fixedProjectId?: string | null
  projects: Project[]
  milestones: Milestone[]
  teamMembers: TeamMemberOption[]
  onClose: () => void
  onSubmit: (values: TaskFormValues) => void
}

type FormErrors = Partial<Record<keyof TaskFormValues, string>>

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function getInitialValues(
  task: Task | null | undefined,
  fixedProjectId: string | null | undefined,
): TaskFormValues {
  if (task) {
    return {
      title: task.title,
      description: task.description,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      priority: task.priority,
      startDate: task.startDate,
      dueDate: task.dueDate,
      status: task.status,
      milestoneId: task.milestoneId ?? '',
    }
  }
  return {
    title: '',
    description: '',
    projectId: fixedProjectId ?? '',
    assigneeId: '',
    priority: 'Medium',
    startDate: '',
    dueDate: '',
    status: 'Pending',
    milestoneId: '',
  }
}

function validateTaskForm(values: TaskFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.title.trim()) {
    errors.title = 'Task title is required.'
  } else if (values.title.trim().length < 3) {
    errors.title = 'Task title must be at least 3 characters.'
  }

  if (!values.projectId) {
    errors.projectId = 'Project selection is required.'
  }

  if (!values.assigneeId) {
    errors.assigneeId = 'Please assign a team member.'
  }

  if (!values.priority) {
    errors.priority = 'Priority is required.'
  }

  if (!values.startDate) {
    errors.startDate = 'Start date is required.'
  } else if (!isValidIsoDate(values.startDate)) {
    errors.startDate = 'Enter a valid start date.'
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.'
  } else if (!isValidIsoDate(values.dueDate)) {
    errors.dueDate = 'Enter a valid due date.'
  } else if (
    values.startDate &&
    isValidIsoDate(values.startDate) &&
    values.dueDate < values.startDate
  ) {
    errors.dueDate = 'Due date cannot be earlier than start date.'
  }

  return errors
}

interface TaskFormBodyProps {
  mode: 'create' | 'edit'
  initialTask?: Task | null
  fixedProjectId?: string | null
  projects: Project[]
  milestones: Milestone[]
  teamMembers: TeamMemberOption[]
  onClose: () => void
  onSubmit: (values: TaskFormValues) => void
}

function TaskFormBody({
  mode,
  initialTask,
  fixedProjectId,
  projects,
  milestones,
  teamMembers,
  onClose,
  onSubmit,
}: TaskFormBodyProps) {
  const [values, setValues] = useState<TaskFormValues>(() =>
    getInitialValues(initialTask, fixedProjectId),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectableProjects = projects.filter(
    (item) => !item.archived || item.id === values.projectId,
  )

  const projectMilestones = milestones.filter(
    (item) => item.projectId === values.projectId,
  )

  const selectableTeamMembers = teamMembers.filter(
    (member) => !member.archived || member.id === values.assigneeId,
  )

  const updateField = <K extends keyof TaskFormValues>(
    key: K,
    value: TaskFormValues[K],
  ) => {
    setValues((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'projectId') {
        const milestoneStillValid = milestones.some(
          (item) =>
            item.id === prev.milestoneId && item.projectId === value,
        )
        if (!milestoneStillValid) {
          next.milestoneId = ''
        }
      }
      return next
    })
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateTaskForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <CheckSquare className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="task-form-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Create New Task' : 'Edit Task'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Assign site work packages, priority, schedule, and milestone linkage.'
                  : `Updating ${initialTask?.id ?? 'task'} details.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] transition-colors hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Task Title */}
            <div>
              <label
                htmlFor="task-title"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Task Title <span className="text-red-500">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Inspect Level 12 PT slab tendon stressing"
                aria-invalid={Boolean(errors.title)}
                className={`bw-input px-3 py-2 text-xs ${
                  errors.title ? 'border-red-400 focus:border-red-500' : ''
                }`}
              />
              {errors.title && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            {/* Task Description */}
            <div>
              <label
                htmlFor="task-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Task Description
              </label>
              <textarea
                id="task-description"
                rows={3}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Outline execution requirements, QA checks, or safety prerequisites..."
                className="bw-input resize-none px-3 py-2 text-xs"
              />
            </div>

            {/* Project + Assignee */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="task-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId) && mode === 'create'}
                  onChange={(e) => updateField('projectId', e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className={`bw-input px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
                    errors.projectId ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                >
                  <option value="">Select project...</option>
                  {selectableProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.id})
                    </option>
                  ))}
                </select>
                {errors.projectId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.projectId}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-assignee"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Assigned Team Member <span className="text-red-500">*</span>
                </label>
                <select
                  id="task-assignee"
                  value={values.assigneeId}
                  onChange={(e) => updateField('assigneeId', e.target.value)}
                  aria-invalid={Boolean(errors.assigneeId)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.assigneeId
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                >
                  <option value="">Select team member...</option>
                  {selectableTeamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                      {member.archived ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
                {errors.assigneeId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.assigneeId}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Priority + Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Priority <span className="text-red-500">*</span>
                </label>
                <select
                  id="task-priority"
                  value={values.priority}
                  onChange={(e) =>
                    updateField('priority', e.target.value as TaskPriority)
                  }
                  aria-invalid={Boolean(errors.priority)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.priority ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                >
                  {ALL_TASK_PRIORITIES.map((priorityOption) => (
                    <option key={priorityOption} value={priorityOption}>
                      {priorityOption}
                    </option>
                  ))}
                </select>
                {errors.priority && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.priority}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-status"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Status
                </label>
                <select
                  id="task-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as TaskStatus)
                  }
                  className="bw-input px-3 py-2 text-xs"
                >
                  {ALL_TASK_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Start Date + Due Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-start-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Start Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="task-start-date"
                  type="date"
                  value={values.startDate}
                  onChange={(e) => updateField('startDate', e.target.value)}
                  aria-invalid={Boolean(errors.startDate)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.startDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.startDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.startDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-due-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Due Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => updateField('dueDate', e.target.value)}
                  aria-invalid={Boolean(errors.dueDate)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.dueDate ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.dueDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.dueDate}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Associated Milestone (optional) */}
            <div>
              <label
                htmlFor="task-milestone"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Associated Milestone (optional)
              </label>
              <select
                id="task-milestone"
                value={values.milestoneId}
                disabled={!values.projectId}
                onChange={(e) => updateField('milestoneId', e.target.value)}
                className="bw-input px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
              >
                <option value="">
                  {values.projectId
                    ? projectMilestones.length > 0
                      ? 'No linked milestone (Optional)'
                      : 'No milestones defined for selected project'
                    : 'Select a project first'}
                </option>
                {projectMilestones.map((milestone) => (
                  <option key={milestone.id} value={milestone.id}>
                    {milestone.name} ({milestone.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-5 py-2 text-xs font-medium"
            >
              {mode === 'create' ? 'Save Task' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function TaskFormModal({
  isOpen,
  mode,
  initialTask,
  fixedProjectId,
  projects,
  milestones,
  teamMembers,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  if (!isOpen) return null

  const formKey =
    mode === 'edit' && initialTask
      ? `edit-${initialTask.id}`
      : `create-${fixedProjectId ?? 'global'}`

  return (
    <TaskFormBody
      key={formKey}
      mode={mode}
      initialTask={initialTask}
      fixedProjectId={fixedProjectId}
      projects={projects}
      milestones={milestones}
      teamMembers={teamMembers}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

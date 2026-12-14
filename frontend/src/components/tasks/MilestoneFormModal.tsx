import { AlertCircle, Calendar, Target, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { Project } from '../../types/project'
import type {
  Milestone,
  MilestoneFormValues,
  MilestoneStatus,
  Task,
  TeamMemberOption,
} from '../../types/task'
import {
  ALL_MILESTONE_STATUSES,
  TASK_STATUS_BADGE_CLASS,
} from './taskStatusStyles'

interface MilestoneFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialMilestone?: Milestone | null
  fixedProjectId?: string | null
  projects: Project[]
  teamMembers: TeamMemberOption[]
  associatedTasks?: Task[]
  onClose: () => void
  onSubmit: (values: MilestoneFormValues) => void
}

type FormErrors = Partial<Record<keyof MilestoneFormValues, string>>

function getInitialValues(
  milestone: Milestone | null | undefined,
  fixedProjectId: string | null | undefined,
  defaultOwnerName: string,
): MilestoneFormValues {
  if (milestone) {
    return {
      name: milestone.name,
      description: milestone.description,
      projectId: milestone.projectId,
      targetDate: milestone.targetDate,
      status: milestone.status,
      ownerName: milestone.ownerName,
    }
  }
  return {
    name: '',
    description: '',
    projectId: fixedProjectId ?? '',
    targetDate: '',
    status: 'Pending',
    ownerName: defaultOwnerName,
  }
}

function validateMilestoneForm(values: MilestoneFormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.name.trim()) {
    errors.name = 'Milestone name is required.'
  } else if (values.name.trim().length < 3) {
    errors.name = 'Milestone name must be at least 3 characters.'
  }

  if (!values.description.trim()) {
    errors.description = 'Description is required.'
  }

  if (!values.projectId) {
    errors.projectId = 'Project selection is required.'
  }

  if (!values.targetDate) {
    errors.targetDate = 'Target date is required.'
  }

  if (!values.ownerName.trim()) {
    errors.ownerName = 'Owner name is required.'
  }

  return errors
}

interface MilestoneFormBodyProps {
  mode: 'create' | 'edit'
  initialMilestone?: Milestone | null
  fixedProjectId?: string | null
  projects: Project[]
  teamMembers: TeamMemberOption[]
  associatedTasks: Task[]
  onClose: () => void
  onSubmit: (values: MilestoneFormValues) => void
}

function MilestoneFormBody({
  mode,
  initialMilestone,
  fixedProjectId,
  projects,
  teamMembers,
  associatedTasks,
  onClose,
  onSubmit,
}: MilestoneFormBodyProps) {
  const [values, setValues] = useState<MilestoneFormValues>(() =>
    getInitialValues(
      initialMilestone,
      fixedProjectId,
      teamMembers.find((member) => !member.archived)?.name ??
        teamMembers[0]?.name ??
        'Arjun Mehta',
    ),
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

  const selectableTeamMembers = teamMembers.filter(
    (member) => !member.archived || member.name === values.ownerName,
  )

  const updateField = <K extends keyof MilestoneFormValues>(
    key: K,
    value: MilestoneFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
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
    const validationErrors = validateMilestoneForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      ownerName: values.ownerName.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="milestone-form-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Target className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="milestone-form-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Create Milestone' : 'Edit Milestone'}
              </h2>
              <p className="text-xs text-[#64748B]">
                Define project stage gates, target completion dates, and ownership.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close milestone form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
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
            <div>
              <label
                htmlFor="milestone-name"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Milestone Name <span className="text-red-500">*</span>
              </label>
              <input
                id="milestone-name"
                type="text"
                value={values.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Level 14 Core & Slab Topping Out"
                aria-invalid={Boolean(errors.name)}
                className={`bw-input px-3 py-2 text-xs ${
                  errors.name ? 'border-red-400 focus:border-red-500' : ''
                }`}
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="milestone-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="milestone-description"
                rows={3}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Summarize milestone acceptance criteria and inspection deliverables..."
                aria-invalid={Boolean(errors.description)}
                className={`bw-input resize-none px-3 py-2 text-xs ${
                  errors.description
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.description && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.description}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="milestone-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="milestone-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId) && mode === 'create'}
                  onChange={(e) => updateField('projectId', e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className={`bw-input px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
                    errors.projectId
                      ? 'border-red-400 focus:border-red-500'
                      : ''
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
                  htmlFor="milestone-owner"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Milestone Lead <span className="text-red-500">*</span>
                </label>
                <select
                  id="milestone-owner"
                  value={values.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                  className="bw-input px-3 py-2 text-xs"
                >
                  {selectableTeamMembers.map((member) => (
                    <option key={member.id} value={member.name}>
                      {member.name}
                      {member.archived ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="milestone-target-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Target Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="milestone-target-date"
                  type="date"
                  value={values.targetDate}
                  onChange={(e) => updateField('targetDate', e.target.value)}
                  aria-invalid={Boolean(errors.targetDate)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.targetDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.targetDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.targetDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="milestone-status"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Milestone Status (Manual)
                </label>
                <select
                  id="milestone-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as MilestoneStatus)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_MILESTONE_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Stage status is manual; task completion updates automatically from linked tasks.
                </p>
              </div>
            </div>

            {mode === 'edit' && (
              <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5">
                <p className="text-xs font-semibold text-[#18213B]">
                  Associated Tasks ({associatedTasks.length})
                </p>
                {associatedTasks.length === 0 ? (
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    No tasks are currently linked to this milestone. Link tasks via the Task form to track automated completion.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {associatedTasks.map((task) => (
                      <li
                        key={task.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="truncate font-medium text-[#18213B]">
                          <span className="mr-1.5 text-[#215DE9]">{task.id}</span>
                          {task.title}
                        </span>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${TASK_STATUS_BADGE_CLASS[task.status]}`}
                        >
                          {task.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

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
              {mode === 'create' ? 'Save Milestone' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function MilestoneFormModal({
  isOpen,
  mode,
  initialMilestone,
  fixedProjectId,
  projects,
  teamMembers,
  associatedTasks = [],
  onClose,
  onSubmit,
}: MilestoneFormModalProps) {
  if (!isOpen) return null

  const formKey =
    mode === 'edit' && initialMilestone
      ? `edit-ms-${initialMilestone.id}`
      : `create-ms-${fixedProjectId ?? 'global'}`

  return (
    <MilestoneFormBody
      key={formKey}
      mode={mode}
      initialMilestone={initialMilestone}
      fixedProjectId={fixedProjectId}
      projects={projects}
      teamMembers={teamMembers}
      associatedTasks={associatedTasks}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

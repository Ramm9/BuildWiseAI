import { AlertCircle, Building2, Calendar, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type {
  Project,
  ProjectFormValues,
  ProjectStatus,
  ProjectType,
} from '../../types/project'
import {
  ALL_PROJECT_STATUSES,
  ALL_PROJECT_TYPES,
  formatInrCompact,
} from './projectStatusStyles'

interface ProjectFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialProject?: Project | null
  onClose: () => void
  onSubmit: (values: ProjectFormValues) => void
}

type FormErrors = Partial<Record<keyof ProjectFormValues, string>>

const EMPTY_FORM_VALUES: ProjectFormValues = {
  name: '',
  description: '',
  location: '',
  manager: '',
  startDate: '',
  expectedCompletionDate: '',
  estimatedBudget: '',
  status: 'Planning',
  clientName: '',
  projectType: 'Commercial',
}

function toInitialValues(project?: Project | null): ProjectFormValues {
  if (!project) return EMPTY_FORM_VALUES
  return {
    name: project.name,
    description: project.description,
    location: project.location,
    manager: project.manager,
    startDate: project.startDate,
    expectedCompletionDate: project.expectedCompletionDate,
    estimatedBudget: String(project.estimatedBudget),
    status: project.status,
    clientName: project.clientName,
    projectType: project.projectType,
  }
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function validateProjectForm(values: ProjectFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Project name is required.'
  } else if (values.name.trim().length < 3) {
    errors.name = 'Project name must be at least 3 characters.'
  }

  if (!values.description.trim()) {
    errors.description = 'Project description is required.'
  } else if (values.description.trim().length < 10) {
    errors.description = 'Please enter a brief description (at least 10 characters).'
  }

  if (!values.location.trim()) {
    errors.location = 'Project location is required.'
  }

  if (!values.manager.trim()) {
    errors.manager = 'Project manager is required.'
  }

  if (!values.clientName.trim()) {
    errors.clientName = 'Client name is required.'
  }

  if (!values.startDate) {
    errors.startDate = 'Start date is required.'
  } else if (!isValidIsoDate(values.startDate)) {
    errors.startDate = 'Enter a valid start date.'
  }

  if (!values.expectedCompletionDate) {
    errors.expectedCompletionDate = 'Expected completion date is required.'
  } else if (!isValidIsoDate(values.expectedCompletionDate)) {
    errors.expectedCompletionDate = 'Enter a valid completion date.'
  } else if (
    values.startDate &&
    isValidIsoDate(values.startDate) &&
    values.expectedCompletionDate < values.startDate
  ) {
    errors.expectedCompletionDate =
      'Completion date cannot precede the start date.'
  }

  const parsedBudget = Number(values.estimatedBudget)
  if (!values.estimatedBudget.trim()) {
    errors.estimatedBudget = 'Estimated budget is required.'
  } else if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
    errors.estimatedBudget = 'Budget must be a positive amount.'
  }

  return errors
}

interface ProjectFormBodyProps {
  mode: 'create' | 'edit'
  initialProject?: Project | null
  onClose: () => void
  onSubmit: (values: ProjectFormValues) => void
}

function ProjectFormBody({
  mode,
  initialProject,
  onClose,
  onSubmit,
}: ProjectFormBodyProps) {
  const [values, setValues] = useState<ProjectFormValues>(() =>
    toInitialValues(initialProject),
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

  const updateField = <K extends keyof ProjectFormValues>(
    key: K,
    value: ProjectFormValues[K],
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
    const validationErrors = validateProjectForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      manager: values.manager.trim(),
      clientName: values.clientName.trim(),
      estimatedBudget: values.estimatedBudget.trim(),
    })
  }

  const parsedBudgetPreview = Number(values.estimatedBudget)
  const showBudgetPreview =
    Number.isFinite(parsedBudgetPreview) && parsedBudgetPreview > 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Building2 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="project-form-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Create New Project' : 'Edit Project'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Add a construction project with schedule, client, and budget baseline.'
                  : `Updating details for ${initialProject?.id ?? 'project'}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] transition-colors hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Project Name + Client Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-name"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="project-name"
                  type="text"
                  value={values.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Emerald Business Park"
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
                  htmlFor="project-client"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="project-client"
                  type="text"
                  value={values.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  placeholder="e.g. Emerald Urban Developers"
                  aria-invalid={Boolean(errors.clientName)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.clientName ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.clientName && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.clientName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Project Description */}
            <div>
              <label
                htmlFor="project-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Project Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="project-description"
                rows={3}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Summarize structural scope, building configuration, and site deliverables..."
                aria-invalid={Boolean(errors.description)}
                className={`bw-input resize-none px-3 py-2 text-xs ${
                  errors.description ? 'border-red-400 focus:border-red-500' : ''
                }`}
              />
              {errors.description && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.description}</span>
                </p>
              )}
            </div>

            {/* Location + Project Manager */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-location"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project Location <span className="text-red-500">*</span>
                </label>
                <input
                  id="project-location"
                  type="text"
                  value={values.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Whitefield, Bengaluru"
                  aria-invalid={Boolean(errors.location)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.location ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.location && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.location}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="project-manager"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project Manager <span className="text-red-500">*</span>
                </label>
                <input
                  id="project-manager"
                  type="text"
                  value={values.manager}
                  onChange={(e) => updateField('manager', e.target.value)}
                  placeholder="e.g. Arjun Mehta"
                  aria-invalid={Boolean(errors.manager)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.manager ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.manager && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.manager}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Project Type + Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-type"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project Type
                </label>
                <select
                  id="project-type"
                  value={values.projectType}
                  onChange={(e) =>
                    updateField('projectType', e.target.value as ProjectType)
                  }
                  className="bw-input px-3 py-2 text-xs"
                >
                  {ALL_PROJECT_TYPES.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="project-status"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project Status
                </label>
                <select
                  id="project-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as ProjectStatus)
                  }
                  className="bw-input px-3 py-2 text-xs"
                >
                  {ALL_PROJECT_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Start Date + Expected Completion Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-start-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Start Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="project-start-date"
                  type="date"
                  value={values.startDate}
                  onChange={(e) => updateField('startDate', e.target.value)}
                  aria-invalid={Boolean(errors.startDate)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.startDate ? 'border-red-400 focus:border-red-500' : ''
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
                  htmlFor="project-completion-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Expected Completion Date{' '}
                    <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="project-completion-date"
                  type="date"
                  value={values.expectedCompletionDate}
                  onChange={(e) =>
                    updateField('expectedCompletionDate', e.target.value)
                  }
                  aria-invalid={Boolean(errors.expectedCompletionDate)}
                  className={`bw-input px-3 py-2 text-xs ${
                    errors.expectedCompletionDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.expectedCompletionDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.expectedCompletionDate}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Estimated Budget */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="project-budget"
                  className="block text-xs font-medium text-[#18213B]"
                >
                  Estimated Budget (INR) <span className="text-red-500">*</span>
                </label>
                {showBudgetPreview && (
                  <span className="rounded-full bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                    Formatted: {formatInrCompact(parsedBudgetPreview)}
                  </span>
                )}
              </div>
              <input
                id="project-budget"
                type="number"
                min="1"
                step="10000"
                value={values.estimatedBudget}
                onChange={(e) => updateField('estimatedBudget', e.target.value)}
                placeholder="e.g. 18500000"
                aria-invalid={Boolean(errors.estimatedBudget)}
                className={`bw-input px-3 py-2 text-xs ${
                  errors.estimatedBudget
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.estimatedBudget ? (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.estimatedBudget}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Enter full INR figure (for example, 18500000 displays as ₹1.85 Cr).
                </p>
              )}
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
              {mode === 'create' ? 'Save Project' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ProjectFormModal({
  isOpen,
  mode,
  initialProject,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  if (!isOpen) return null

  const formKey =
    mode === 'edit' && initialProject
      ? `edit-${initialProject.id}`
      : 'create-new'

  return (
    <ProjectFormBody
      key={formKey}
      mode={mode}
      initialProject={initialProject}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

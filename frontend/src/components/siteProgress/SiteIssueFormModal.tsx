import { AlertCircle, AlertTriangle, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Project } from '../../types/project'
import type {
  SiteIssue,
  SiteIssueFormValues,
  SiteIssueSeverity,
  SiteIssueStatus,
} from '../../types/siteProgress'
import type { TeamMember } from '../../types/team'
import { getTodayLocalIsoDate } from '../tasks/taskStatusStyles'
import {
  ALL_ISSUE_SEVERITIES,
  ALL_ISSUE_STATUSES,
  getIssueNotesLabel,
  getIssueNotesPlaceholder,
} from './siteProgressUtils'

interface SiteIssueFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialIssue?: SiteIssue | null
  fixedProjectId?: string | null
  projects: Project[]
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: SiteIssueFormValues) => void
}

type FormErrors = Partial<Record<keyof SiteIssueFormValues, string>>

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function getInitialValues(
  initialIssue: SiteIssue | null | undefined,
  fixedProjectId: string | null | undefined,
  projects: Project[],
  teamMembers: TeamMember[],
): SiteIssueFormValues {
  if (initialIssue) {
    return {
      title: initialIssue.title,
      projectId: initialIssue.projectId,
      description: initialIssue.description,
      reportedDate: initialIssue.reportedDate,
      reportedById: initialIssue.reportedById,
      severity: initialIssue.severity,
      status: initialIssue.status,
      assignedMemberId: initialIssue.assignedMemberId ?? '',
      resolutionNotes: initialIssue.resolutionNotes,
    }
  }

  const defaultProject =
    (fixedProjectId
      ? projects.find((item) => item.id === fixedProjectId)
      : undefined) ??
    projects.find((item) => !item.archived) ??
    projects[0]
  const defaultMember =
    teamMembers.find((item) => !item.archived) ?? teamMembers[0]

  return {
    title: '',
    projectId: fixedProjectId || defaultProject?.id || '',
    description: '',
    reportedDate: getTodayLocalIsoDate(),
    reportedById: defaultMember?.id || '',
    severity: 'Medium',
    status: 'Open',
    assignedMemberId: '',
    resolutionNotes: '',
  }
}

function validateIssueForm(values: SiteIssueFormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.title.trim()) {
    errors.title = 'Issue title is required.'
  }
  if (!values.projectId) {
    errors.projectId = 'Project is required.'
  }
  if (!values.description.trim()) {
    errors.description = 'Issue description is required.'
  }
  if (!values.reportedDate) {
    errors.reportedDate = 'Reported date is required.'
  } else if (!isValidIsoDate(values.reportedDate)) {
    errors.reportedDate = 'Enter a valid reported date.'
  }
  if (!values.reportedById) {
    errors.reportedById = 'Reported By member is required.'
  }
  return errors
}

interface SiteIssueFormBodyProps {
  mode: 'create' | 'edit'
  initialIssue?: SiteIssue | null
  fixedProjectId?: string | null
  projects: Project[]
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: SiteIssueFormValues) => void
}

function SiteIssueFormBody({
  mode,
  initialIssue,
  fixedProjectId,
  projects,
  teamMembers,
  onClose,
  onSubmit,
}: SiteIssueFormBodyProps) {
  const [values, setValues] = useState<SiteIssueFormValues>(() =>
    getInitialValues(initialIssue, fixedProjectId, projects, teamMembers),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectableProjects = useMemo(
    () =>
      projects.filter((item) => !item.archived || item.id === values.projectId),
    [projects, values.projectId],
  )

  const selectableReporters = useMemo(
    () =>
      teamMembers.filter(
        (item) => !item.archived || item.id === values.reportedById,
      ),
    [teamMembers, values.reportedById],
  )

  const selectableAssignees = useMemo(
    () =>
      teamMembers.filter(
        (item) => !item.archived || item.id === values.assignedMemberId,
      ),
    [teamMembers, values.assignedMemberId],
  )

  const updateField = <K extends keyof SiteIssueFormValues>(
    key: K,
    value: SiteIssueFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateIssueForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      resolutionNotes: values.resolutionNotes.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-issue-form-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <AlertTriangle className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="site-issue-form-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Record Site Issue' : 'Edit Site Issue'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Log a site snag, safety observation, material delay, or inspection finding.'
                  : `Updating issue ${initialIssue?.id ?? 'record'}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close site issue form"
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
            <div className="w-full">
              <label
                htmlFor="iss-title"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Issue Title <span className="text-red-500">*</span>
              </label>
              <input
                id="iss-title"
                type="text"
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Basement seepage sump pump strainer clogging"
                aria-invalid={Boolean(errors.title)}
                className={`bw-input w-full px-3 py-2 text-xs ${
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="iss-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="iss-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId)}
                  onChange={(e) => updateField('projectId', e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className="bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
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
                  htmlFor="iss-date"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Reported Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="iss-date"
                  type="date"
                  value={values.reportedDate}
                  onChange={(e) => updateField('reportedDate', e.target.value)}
                  aria-invalid={Boolean(errors.reportedDate)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.reportedDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.reportedDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.reportedDate}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="iss-severity"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Severity <span className="text-red-500">*</span>
                </label>
                <select
                  id="iss-severity"
                  value={values.severity}
                  onChange={(e) =>
                    updateField('severity', e.target.value as SiteIssueSeverity)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_ISSUE_SEVERITIES.map((sev) => (
                    <option key={sev} value={sev}>
                      {sev}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="iss-status"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="iss-status"
                  value={values.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as SiteIssueStatus)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_ISSUE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="iss-reporter"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Reported By <span className="text-red-500">*</span>
                </label>
                <select
                  id="iss-reporter"
                  value={values.reportedById}
                  onChange={(e) => updateField('reportedById', e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  <option value="">Select reporter...</option>
                  {selectableReporters.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                    </option>
                  ))}
                </select>
                {errors.reportedById && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.reportedById}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="iss-assignee"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Assigned Team Member{' '}
                  <span className="text-[#64748B]">(Optional)</span>
                </label>
                <select
                  id="iss-assignee"
                  value={values.assignedMemberId}
                  onChange={(e) =>
                    updateField('assignedMemberId', e.target.value)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  <option value="">Unassigned</option>
                  {selectableAssignees.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="iss-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="iss-description"
                rows={3}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe exact zone, structural or safety impact, and vendor/crew context..."
                aria-invalid={Boolean(errors.description)}
                className={`bw-input min-h-[84px] w-full resize-y px-3 py-2 text-xs leading-relaxed ${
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

            <div className="w-full">
              <label
                htmlFor="iss-resolution"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                {getIssueNotesLabel(values.status)}{' '}
                <span className="text-[#64748B]">(Optional)</span>
              </label>
              <textarea
                id="iss-resolution"
                rows={2}
                value={values.resolutionNotes}
                onChange={(e) => updateField('resolutionNotes', e.target.value)}
                placeholder={getIssueNotesPlaceholder(values.status)}
                className="bw-input min-h-[68px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              {mode === 'create' ? 'Save Site Issue' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function SiteIssueFormModal(props: SiteIssueFormModalProps) {
  if (!props.isOpen) return null
  return (
    <SiteIssueFormBody
      key={`${props.mode}-${props.initialIssue?.id ?? 'new'}-${props.fixedProjectId ?? 'all'}`}
      mode={props.mode}
      initialIssue={props.initialIssue}
      fixedProjectId={props.fixedProjectId}
      projects={props.projects}
      teamMembers={props.teamMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}

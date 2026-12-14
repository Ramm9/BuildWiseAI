import {
  AlertCircle,
  Camera,
  CheckSquare,
  ClipboardCheck,
  ImagePlus,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { Project } from '../../types/project'
import type {
  SitePhoto,
  SiteProgressReport,
  SiteProgressReportFormValues,
} from '../../types/siteProgress'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import { getTodayLocalIsoDate } from '../tasks/taskStatusStyles'
import { formatFileSizeKb, processSelectedPhotoFiles } from './siteProgressUtils'

interface SiteReportFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialReport?: SiteProgressReport | null
  fixedProjectId?: string | null
  projects: Project[]
  tasks: Task[]
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: SiteProgressReportFormValues) => void
}

type FormErrors = Partial<Record<keyof SiteProgressReportFormValues, string>>

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function getInitialValues(
  initialReport: SiteProgressReport | null | undefined,
  fixedProjectId: string | null | undefined,
  projects: Project[],
  teamMembers: TeamMember[],
): SiteProgressReportFormValues {
  if (initialReport) {
    return {
      projectId: initialReport.projectId,
      reportDate: initialReport.reportDate,
      preparedById: initialReport.preparedById,
      workCompleted: initialReport.workCompleted,
      workPlannedNextDay: initialReport.workPlannedNextDay,
      issuesOrDelays: initialReport.issuesOrDelays,
      observationsSummary: initialReport.observationsSummary,
      reportedProgress: String(initialReport.reportedProgress),
      relatedTaskIds: [...initialReport.relatedTaskIds],
      photos: initialReport.photos.map((photo) => ({ ...photo })),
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
    projectId: fixedProjectId || defaultProject?.id || '',
    reportDate: getTodayLocalIsoDate(),
    preparedById: defaultMember?.id || '',
    workCompleted: '',
    workPlannedNextDay: '',
    issuesOrDelays: '',
    observationsSummary: '',
    reportedProgress:
      defaultProject !== undefined ? String(defaultProject.progress) : '0',
    relatedTaskIds: [],
    photos: [],
  }
}

function validateReportForm(values: SiteProgressReportFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.projectId) {
    errors.projectId = 'Please select a project.'
  }

  if (!values.reportDate) {
    errors.reportDate = 'Report date is required.'
  } else if (!isValidIsoDate(values.reportDate)) {
    errors.reportDate = 'Enter a valid report date.'
  }

  if (!values.preparedById) {
    errors.preparedById = 'Prepared By team member is required.'
  }

  if (!values.workCompleted.trim()) {
    errors.workCompleted = 'Please describe the work completed today.'
  }

  const rawProgress = values.reportedProgress.trim()
  if (rawProgress === '') {
    errors.reportedProgress = 'Reported progress percentage is required.'
  } else {
    const parsed = Number(rawProgress)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      errors.reportedProgress = 'Progress percentage must be between 0 and 100.'
    }
  }

  return errors
}

interface ReportFormBodyProps {
  mode: 'create' | 'edit'
  initialReport?: SiteProgressReport | null
  fixedProjectId?: string | null
  projects: Project[]
  tasks: Task[]
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: SiteProgressReportFormValues) => void
}

function SiteReportFormBody({
  mode,
  initialReport,
  fixedProjectId,
  projects,
  tasks,
  teamMembers,
  onClose,
  onSubmit,
}: ReportFormBodyProps) {
  const [values, setValues] = useState<SiteProgressReportFormValues>(() =>
    getInitialValues(initialReport, fixedProjectId, projects, teamMembers),
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [photoErrors, setPhotoErrors] = useState<string[]>([])
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const photoSeqRef = useRef(1)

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

  const selectableMembers = useMemo(
    () =>
      teamMembers.filter(
        (item) => !item.archived || item.id === values.preparedById,
      ),
    [teamMembers, values.preparedById],
  )

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === values.projectId),
    [tasks, values.projectId],
  )

  const selectedProject = useMemo(
    () => projects.find((item) => item.id === values.projectId) ?? null,
    [projects, values.projectId],
  )

  const updateField = <K extends keyof SiteProgressReportFormValues>(
    key: K,
    value: SiteProgressReportFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleProjectChange = (nextProjectId: string) => {
    const validTaskIds = new Set(
      tasks
        .filter((item) => item.projectId === nextProjectId)
        .map((item) => item.id),
    )
    const nextProject = projects.find((item) => item.id === nextProjectId)
    setValues((prev) => ({
      ...prev,
      projectId: nextProjectId,
      relatedTaskIds: prev.relatedTaskIds.filter((id) => validTaskIds.has(id)),
      reportedProgress:
        mode === 'create' && nextProject
          ? String(nextProject.progress)
          : prev.reportedProgress,
    }))
    setErrors((prev) => {
      if (!prev.projectId) return prev
      const next = { ...prev }
      delete next.projectId
      return next
    })
  }

  const handleToggleRelatedTask = (taskId: string) => {
    setValues((prev) => {
      const exists = prev.relatedTaskIds.includes(taskId)
      return {
        ...prev,
        relatedTaskIds: exists
          ? prev.relatedTaskIds.filter((id) => id !== taskId)
          : [...prev.relatedTaskIds, taskId],
      }
    })
  }

  const handlePhotoFilesChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    setIsProcessingPhotos(true)
    const { acceptedPhotos, errors: validationMessages, nextSeq } =
      await processSelectedPhotoFiles(
        selectedFiles,
        photoSeqRef.current,
        values.reportDate || getTodayLocalIsoDate(),
      )
    photoSeqRef.current = nextSeq

    setPhotoErrors(validationMessages)
    if (acceptedPhotos.length > 0) {
      setValues((prev) => ({
        ...prev,
        photos: [...prev.photos, ...acceptedPhotos],
      }))
    }
    setIsProcessingPhotos(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpdatePhotoCaption = (photoId: string, caption: string) => {
    setValues((prev) => ({
      ...prev,
      photos: prev.photos.map((photo) =>
        photo.id === photoId ? { ...photo, caption } : photo,
      ),
    }))
  }

  const handleRemovePhoto = (photoId: string) => {
    setValues((prev) => ({
      ...prev,
      photos: prev.photos.filter((photo) => photo.id !== photoId),
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateReportForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    onSubmit({
      projectId: values.projectId,
      reportDate: values.reportDate,
      preparedById: values.preparedById,
      workCompleted: values.workCompleted.trim(),
      workPlannedNextDay: values.workPlannedNextDay.trim(),
      issuesOrDelays: values.issuesOrDelays.trim(),
      observationsSummary: values.observationsSummary.trim(),
      reportedProgress: String(Math.round(Number(values.reportedProgress))),
      relatedTaskIds: values.relatedTaskIds,
      photos: values.photos.map((photo) => ({
        ...photo,
        caption: photo.caption.trim() || photo.fileName,
      })),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-report-form-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[18px]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <ClipboardCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="site-report-form-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create'
                  ? 'Add Daily Site Report'
                  : 'Edit Daily Site Report'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Log daily field execution, completed progress, observations, and site photos.'
                  : `Updating log details for ${initialReport?.id ?? 'report'}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily report form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sr-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="sr-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId)}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className={`bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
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
                  htmlFor="sr-date"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Report Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="sr-date"
                  type="date"
                  value={values.reportDate}
                  onChange={(e) => updateField('reportDate', e.target.value)}
                  aria-invalid={Boolean(errors.reportDate)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.reportDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.reportDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.reportDate}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sr-prepared-by"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Prepared By <span className="text-red-500">*</span>
                </label>
                <select
                  id="sr-prepared-by"
                  value={values.preparedById}
                  onChange={(e) => updateField('preparedById', e.target.value)}
                  aria-invalid={Boolean(errors.preparedById)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.preparedById
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                >
                  <option value="">Select team member...</option>
                  {selectableMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                      {member.archived ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
                {errors.preparedById && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.preparedById}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sr-progress"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Reported Project Completion (%) <span className="text-red-500">*</span>
                </label>
                <input
                  id="sr-progress"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={values.reportedProgress}
                  onChange={(e) =>
                    updateField('reportedProgress', e.target.value)
                  }
                  placeholder="0 - 100"
                  aria-invalid={Boolean(errors.reportedProgress)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.reportedProgress
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.reportedProgress ? (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.reportedProgress}</span>
                  </p>
                ) : selectedProject ? (
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Current project baseline: {selectedProject.progress}% (recorded separately from project baseline)
                  </p>
                ) : null}
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="sr-work-completed"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Work Completed Today <span className="text-red-500">*</span>
              </label>
              <textarea
                id="sr-work-completed"
                rows={3}
                value={values.workCompleted}
                onChange={(e) => updateField('workCompleted', e.target.value)}
                placeholder="Summarize structural, civil, MEP, or finishing progress accomplished today..."
                aria-invalid={Boolean(errors.workCompleted)}
                className={`bw-input min-h-[84px] w-full resize-y px-3 py-2 text-xs leading-relaxed ${
                  errors.workCompleted
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.workCompleted && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.workCompleted}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sr-work-planned"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Work Planned for Next Day
                </label>
                <textarea
                  id="sr-work-planned"
                  rows={3}
                  value={values.workPlannedNextDay}
                  onChange={(e) =>
                    updateField('workPlannedNextDay', e.target.value)
                  }
                  placeholder="Next day crew targets, pours, inspections, or material shifts..."
                  className="bw-input min-h-[78px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
                />
              </div>

              <div>
                <label
                  htmlFor="sr-issues-delays"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Issues or Delays
                </label>
                <textarea
                  id="sr-issues-delays"
                  rows={3}
                  value={values.issuesOrDelays}
                  onChange={(e) => updateField('issuesOrDelays', e.target.value)}
                  placeholder="Note bottlenecks, weather stops, equipment hold-ups, or state none..."
                  className="bw-input min-h-[78px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="sr-observations"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Site Observations
              </label>
              <textarea
                id="sr-observations"
                rows={2}
                value={values.observationsSummary}
                onChange={(e) =>
                  updateField('observationsSummary', e.target.value)
                }
                placeholder="QA/QC checks, safety compliance, concrete test readings, or client visit notes..."
                className="bw-input min-h-[68px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
            </div>

            {/* Related Tasks Selector */}
            <div className="w-full">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#18213B]">
                  <CheckSquare className="h-3.5 w-3.5 text-[#215DE9]" />
                  <span>
                    Related Tasks{' '}
                    <span className="font-normal text-[#64748B]">(Optional)</span>
                  </span>
                </span>
                <span className="text-[11px] text-[#64748B]">
                  {values.relatedTaskIds.length} linked
                </span>
              </div>

              {projectTasks.length === 0 ? (
                <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-2.5 text-[11px] text-[#64748B]">
                  No tasks found for the selected project.
                </p>
              ) : (
                <div className="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-2.5 sm:grid-cols-2">
                  {projectTasks.map((task) => {
                    const checked = values.relatedTaskIds.includes(task.id)
                    return (
                      <label
                        key={task.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                          checked
                            ? 'border-[#215DE9] bg-[#F0F4FF]'
                            : 'border-[#E7ECF3] bg-white hover:bg-[#F7F9FF]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleRelatedTask(task.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-[#E7ECF3] accent-[#215DE9]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-[#18213B]">
                            {task.id} · {task.title}
                          </span>
                          <span className="text-[10px] text-[#64748B]">
                            {task.assigneeName} · {task.status}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Multiple Photograph Upload + Preview */}
            <div className="w-full rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF]/70 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                    <Camera className="h-3.5 w-3.5 text-[#215DE9]" />
                    <span>Construction Photographs ({values.photos.length})</span>
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Upload JPEG, PNG, or WebP site photos (max 5 MB each). Kept in browser preview state only until backend file storage connects.
                  </p>
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoFilesChange}
                    aria-label="Upload construction photographs"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessingPhotos}
                    className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#215DE9] disabled:opacity-60"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>
                      {isProcessingPhotos ? 'Preparing Previews...' : 'Select Photos'}
                    </span>
                  </button>
                </div>
              </div>

              {photoErrors.length > 0 && (
                <div className="mt-3 space-y-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {photoErrors.map((msg) => (
                    <p key={msg} className="flex items-start gap-1.5">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{msg}</span>
                    </p>
                  ))}
                </div>
              )}

              {values.photos.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {values.photos.map((photo: SitePhoto) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-[#E7ECF3] bg-white"
                    >
                      <div className="relative h-28 bg-[#EEF2FA]">
                        <img
                          src={photo.url}
                          alt={photo.caption || photo.fileName}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          aria-label={`Remove ${photo.fileName}`}
                          className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#18213B]/75 text-white transition-colors hover:bg-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-1.5 p-2.5">
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            handleUpdatePhotoCaption(photo.id, e.target.value)
                          }
                          placeholder="Add photo caption..."
                          aria-label={`Caption for ${photo.fileName}`}
                          className="bw-input w-full px-2 py-1 text-[11px]"
                        />
                        <div className="flex items-center justify-between gap-2 text-[10px] text-[#64748B]">
                          <span className="truncate" title={photo.fileName}>
                            {photo.fileName}
                          </span>
                          <span className="shrink-0">
                            {formatFileSizeKb(photo.sizeBytes)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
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
              {mode === 'create' ? 'Save Daily Report' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function SiteReportFormModal(props: SiteReportFormModalProps) {
  if (!props.isOpen) return null
  return (
    <SiteReportFormBody
      key={`${props.mode}-${props.initialReport?.id ?? 'new'}-${props.fixedProjectId ?? 'all'}`}
      mode={props.mode}
      initialReport={props.initialReport}
      fixedProjectId={props.fixedProjectId}
      projects={props.projects}
      tasks={props.tasks}
      teamMembers={props.teamMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}

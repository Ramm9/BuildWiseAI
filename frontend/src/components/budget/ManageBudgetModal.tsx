import { AlertCircle, Sliders, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { BudgetAdjustmentFormValues, Expense } from '../../types/budget'
import type { Project } from '../../types/project'
import { formatInrCompact, formatInrExact } from '../projects/projectStatusStyles'
import { calculateProjectBudgetMetrics } from './budgetMath'

interface ManageBudgetModalProps {
  isOpen: boolean
  projects: Project[]
  expenses: Expense[]
  fixedProjectId?: string | null
  onClose: () => void
  onSubmit: (values: BudgetAdjustmentFormValues) => void
}

type FormErrors = Partial<Record<keyof BudgetAdjustmentFormValues, string>>

function ManageBudgetBody({
  projects,
  expenses,
  fixedProjectId,
  onClose,
  onSubmit,
}: Omit<ManageBudgetModalProps, 'isOpen'>) {
  const activeProjects = projects.filter((item) => !item.archived)
  const initialProjectId =
    fixedProjectId || activeProjects[0]?.id || projects[0]?.id || ''
  const initialProject = projects.find((item) => item.id === initialProjectId)

  const [values, setValues] = useState<BudgetAdjustmentFormValues>({
    projectId: initialProjectId,
    revisedBudget: initialProject
      ? String(initialProject.estimatedBudget)
      : '',
    reason: '',
  })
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

  const selectedProject =
    projects.find((item) => item.id === values.projectId) ?? null
  const projectExpenses = selectedProject
    ? expenses.filter((item) => item.projectId === selectedProject.id)
    : []
  const currentMetrics = selectedProject
    ? calculateProjectBudgetMetrics(
        selectedProject.estimatedBudget,
        projectExpenses,
      )
    : null

  const parsedRevised = Number(values.revisedBudget)
  const isValidRevised = Number.isFinite(parsedRevised) && parsedRevised > 0
  const projectedDelta =
    selectedProject && isValidRevised
      ? parsedRevised - selectedProject.estimatedBudget
      : 0
  const projectedUtilization =
    isValidRevised && currentMetrics
      ? (currentMetrics.spent / parsedRevised) * 100
      : 0

  const handleProjectChange = (nextProjectId: string) => {
    const match = projects.find((item) => item.id === nextProjectId)
    setValues((prev) => ({
      ...prev,
      projectId: nextProjectId,
      revisedBudget: match ? String(match.estimatedBudget) : '',
    }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next.projectId
      delete next.revisedBudget
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}

    if (!values.projectId) {
      nextErrors.projectId = 'Please select a project.'
    }
    if (!values.revisedBudget.trim()) {
      nextErrors.revisedBudget = 'Revised allocated budget is required.'
    } else if (!Number.isFinite(parsedRevised) || parsedRevised <= 0) {
      nextErrors.revisedBudget = 'Allocated budget must be a positive amount.'
    }
    if (!values.reason.trim()) {
      nextErrors.reason = 'Please state the reason for this budget change.'
    } else if (values.reason.trim().length < 6) {
      nextErrors.reason = 'Reason must be at least 6 characters.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      projectId: values.projectId,
      revisedBudget: values.revisedBudget.trim(),
      reason: values.reason.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-budget-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Sliders className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="manage-budget-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                Manage Project Budget
              </h2>
              <p className="text-xs text-[#64748B]">
                Revise a project&apos;s allocated budget and log an audit reason.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close budget management dialog"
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
            {/* Project selector */}
            <div>
              <label
                htmlFor="budget-project-select"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Project <span className="text-red-500">*</span>
              </label>
              <select
                id="budget-project-select"
                value={values.projectId}
                disabled={Boolean(fixedProjectId)}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
              >
                {activeProjects.map((project) => (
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

            {/* Current Allocated Budget summary */}
            {selectedProject && currentMetrics && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5 sm:grid-cols-3">
                <div>
                  <span className="text-[11px] text-[#64748B]">
                    Current Allocated Budget
                  </span>
                  <p className="mt-1 text-xs font-semibold text-[#18213B]">
                    {formatInrExact(selectedProject.estimatedBudget)}
                  </p>
                  <span className="text-[10px] text-[#64748B]">
                    {formatInrCompact(selectedProject.estimatedBudget)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#64748B]">
                    Amount Spent
                  </span>
                  <p className="mt-1 text-xs font-semibold text-[#18213B]">
                    {formatInrExact(currentMetrics.spent)}
                  </p>
                  <span className="text-[10px] text-[#64748B]">
                    {currentMetrics.utilizationPct.toFixed(1)}% utilized
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#64748B]">
                    Projected Utilization
                  </span>
                  <p className="mt-1 text-xs font-semibold text-[#215DE9]">
                    {isValidRevised
                      ? `${projectedUtilization.toFixed(1)}%`
                      : '—'}
                  </p>
                  <span className="text-[10px] text-[#64748B]">
                    {projectedDelta === 0
                      ? 'Unchanged'
                      : `${projectedDelta > 0 ? '+' : ''}${formatInrCompact(projectedDelta)}`}
                  </span>
                </div>
              </div>
            )}

            {/* Revised Allocated Budget */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="revised-allocated-budget"
                  className="block text-xs font-medium text-[#18213B]"
                >
                  Revised Allocated Budget (INR){' '}
                  <span className="text-red-500">*</span>
                </label>
                {isValidRevised && (
                  <span className="rounded-full bg-[#F0F4FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#215DE9]">
                    {formatInrCompact(parsedRevised)}
                  </span>
                )}
              </div>
              <input
                id="revised-allocated-budget"
                type="number"
                min="1"
                step="50000"
                value={values.revisedBudget}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    revisedBudget: e.target.value,
                  }))
                  if (errors.revisedBudget) {
                    setErrors((prev) => {
                      const next = { ...prev }
                      delete next.revisedBudget
                      return next
                    })
                  }
                }}
                placeholder="e.g. 26000000"
                aria-invalid={Boolean(errors.revisedBudget)}
                className={`bw-input w-full px-3 py-2 text-xs ${
                  errors.revisedBudget
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.revisedBudget && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.revisedBudget}</span>
                </p>
              )}
            </div>

            {/* Reason for Budget Change */}
            <div>
              <label
                htmlFor="budget-change-reason"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Reason for Budget Change <span className="text-red-500">*</span>
              </label>
              <textarea
                id="budget-change-reason"
                rows={3}
                value={values.reason}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, reason: e.target.value }))
                  if (errors.reason) {
                    setErrors((prev) => {
                      const next = { ...prev }
                      delete next.reason
                      return next
                    })
                  }
                }}
                placeholder="Document change-order reference, material price revision, or scope adjustment..."
                aria-invalid={Boolean(errors.reason)}
                className={`bw-input w-full resize-none px-3 py-2 text-xs ${
                  errors.reason ? 'border-red-400 focus:border-red-500' : ''
                }`}
              />
              {errors.reason && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.reason}</span>
                </p>
              )}
            </div>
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
              Update Budget
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ManageBudgetModal({
  isOpen,
  projects,
  expenses,
  fixedProjectId,
  onClose,
  onSubmit,
}: ManageBudgetModalProps) {
  if (!isOpen) return null

  return (
    <ManageBudgetBody
      key={`manage-budget-${fixedProjectId ?? 'global'}`}
      projects={projects}
      expenses={expenses}
      fixedProjectId={fixedProjectId}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

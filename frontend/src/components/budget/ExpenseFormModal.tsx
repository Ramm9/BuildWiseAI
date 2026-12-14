import { AlertCircle, Calendar, Receipt, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type {
  Expense,
  ExpenseCategory,
  ExpenseFormValues,
  PaymentMethod,
  PaymentStatus,
} from '../../types/budget'
import type { Project } from '../../types/project'
import { formatInrCompact } from '../projects/projectStatusStyles'
import {
  ALL_EXPENSE_CATEGORIES,
  ALL_PAYMENT_METHODS,
  ALL_PAYMENT_STATUSES,
} from './budgetMath'

interface ExpenseFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialExpense?: Expense | null
  fixedProjectId?: string | null
  projects: Project[]
  onClose: () => void
  onSubmit: (values: ExpenseFormValues) => void
}

type FormErrors = Partial<Record<keyof ExpenseFormValues, string>>

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function getInitialValues(
  expense: Expense | null | undefined,
  fixedProjectId: string | null | undefined,
): ExpenseFormValues {
  if (expense) {
    return {
      title: expense.title,
      projectId: expense.projectId,
      description: expense.description,
      category: expense.category,
      vendorName: expense.vendorName,
      amount: String(expense.amount),
      expenseDate: expense.expenseDate,
      dueDate: expense.dueDate,
      paymentStatus: expense.paymentStatus,
      paymentMethod: expense.paymentMethod,
      referenceNumber: expense.referenceNumber,
    }
  }
  return {
    title: '',
    projectId: fixedProjectId ?? '',
    description: '',
    category: 'Materials',
    vendorName: '',
    amount: '',
    expenseDate: '',
    dueDate: '',
    paymentStatus: 'Pending',
    paymentMethod: 'Bank Transfer',
    referenceNumber: '',
  }
}

function validateExpenseForm(values: ExpenseFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.title.trim()) {
    errors.title = 'Expense title is required.'
  } else if (values.title.trim().length < 3) {
    errors.title = 'Expense title must be at least 3 characters.'
  }

  if (!values.projectId) {
    errors.projectId = 'Project selection is required.'
  }

  if (!values.category) {
    errors.category = 'Expense category is required.'
  }

  if (!values.vendorName.trim()) {
    errors.vendorName = 'Vendor name is required.'
  }

  const parsedAmount = Number(values.amount)
  if (!values.amount.trim()) {
    errors.amount = 'Amount is required.'
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be a positive number.'
  }

  if (!values.expenseDate) {
    errors.expenseDate = 'Expense date is required.'
  } else if (!isValidIsoDate(values.expenseDate)) {
    errors.expenseDate = 'Enter a valid expense date.'
  }

  if (!values.dueDate) {
    errors.dueDate = 'Payment due date is required.'
  } else if (!isValidIsoDate(values.dueDate)) {
    errors.dueDate = 'Enter a valid due date.'
  } else if (
    values.expenseDate &&
    isValidIsoDate(values.expenseDate) &&
    values.dueDate < values.expenseDate
  ) {
    errors.dueDate = 'Payment due date cannot precede expense date.'
  }

  if (!values.referenceNumber.trim()) {
    errors.referenceNumber = 'Invoice or reference number is required.'
  }

  return errors
}

interface ExpenseFormBodyProps {
  mode: 'create' | 'edit'
  initialExpense?: Expense | null
  fixedProjectId?: string | null
  projects: Project[]
  onClose: () => void
  onSubmit: (values: ExpenseFormValues) => void
}

function ExpenseFormBody({
  mode,
  initialExpense,
  fixedProjectId,
  projects,
  onClose,
  onSubmit,
}: ExpenseFormBodyProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() =>
    getInitialValues(initialExpense, fixedProjectId),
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

  const updateField = <K extends keyof ExpenseFormValues>(
    key: K,
    value: ExpenseFormValues[K],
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
    const validationErrors = validateExpenseForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      vendorName: values.vendorName.trim(),
      amount: values.amount.trim(),
      referenceNumber: values.referenceNumber.trim(),
    })
  }

  const parsedAmount = Number(values.amount)
  const showPreview = Number.isFinite(parsedAmount) && parsedAmount > 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-form-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Receipt className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="expense-form-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Add Expense' : 'Edit Expense'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Record vendor bills, material purchases, or site operational expenses.'
                  : `Updating expense record ${initialExpense?.id ?? ''}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close expense form"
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
            {/* Title + Project */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="expense-title"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Expense Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="expense-title"
                  type="text"
                  value={values.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. TMT Steel 25mm Consignment"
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

              <div>
                <label
                  htmlFor="expense-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="expense-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId) && mode === 'create'}
                  onChange={(e) => updateField('projectId', e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className={`bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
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
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="expense-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Description
              </label>
              <textarea
                id="expense-description"
                rows={2}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Add invoice scope, BOQ item details, or site delivery notes..."
                className="bw-input w-full resize-none px-3 py-2 text-xs"
              />
            </div>

            {/* Category + Vendor */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="expense-category"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Expense Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="expense-category"
                  value={values.category}
                  onChange={(e) =>
                    updateField('category', e.target.value as ExpenseCategory)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_EXPENSE_CATEGORIES.map((categoryOption) => (
                    <option key={categoryOption} value={categoryOption}>
                      {categoryOption}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="expense-vendor"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Vendor Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="expense-vendor"
                  type="text"
                  value={values.vendorName}
                  onChange={(e) => updateField('vendorName', e.target.value)}
                  placeholder="e.g. Deccan BuildMart & RMC"
                  aria-invalid={Boolean(errors.vendorName)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.vendorName
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.vendorName && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.vendorName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Amount + Invoice Ref */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="expense-amount"
                    className="block text-xs font-medium text-[#18213B]"
                  >
                    Amount (INR) <span className="text-red-500">*</span>
                  </label>
                  {showPreview && (
                    <span className="rounded-full bg-[#F0F4FF] px-2 py-0.5 text-[10px] font-semibold text-[#215DE9]">
                      {formatInrCompact(parsedAmount)}
                    </span>
                  )}
                </div>
                <input
                  id="expense-amount"
                  type="number"
                  min="1"
                  step="100"
                  value={values.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="e.g. 450000"
                  aria-invalid={Boolean(errors.amount)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.amount ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.amount && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.amount}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expense-ref"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Invoice / Reference Number{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="expense-ref"
                  type="text"
                  value={values.referenceNumber}
                  onChange={(e) =>
                    updateField('referenceNumber', e.target.value)
                  }
                  placeholder="e.g. INV-2026-9045"
                  aria-invalid={Boolean(errors.referenceNumber)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.referenceNumber
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.referenceNumber && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.referenceNumber}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Expense Date + Due Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="expense-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Expense Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="expense-date"
                  type="date"
                  value={values.expenseDate}
                  onChange={(e) => updateField('expenseDate', e.target.value)}
                  aria-invalid={Boolean(errors.expenseDate)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.expenseDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.expenseDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.expenseDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expense-due-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    Payment Due Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="expense-due-date"
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => updateField('dueDate', e.target.value)}
                  aria-invalid={Boolean(errors.dueDate)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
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

            {/* Payment Status + Payment Method */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="expense-status"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Payment Status
                </label>
                <select
                  id="expense-status"
                  value={values.paymentStatus}
                  onChange={(e) =>
                    updateField(
                      'paymentStatus',
                      e.target.value as PaymentStatus,
                    )
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_PAYMENT_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="expense-method"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Payment Method
                </label>
                <select
                  id="expense-method"
                  value={values.paymentMethod}
                  onChange={(e) =>
                    updateField(
                      'paymentMethod',
                      e.target.value as PaymentMethod,
                    )
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_PAYMENT_METHODS.map((methodOption) => (
                    <option key={methodOption} value={methodOption}>
                      {methodOption}
                    </option>
                  ))}
                </select>
              </div>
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
              {mode === 'create' ? 'Save Expense' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ExpenseFormModal({
  isOpen,
  mode,
  initialExpense,
  fixedProjectId,
  projects,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) {
  if (!isOpen) return null

  const formKey =
    mode === 'edit' && initialExpense
      ? `edit-exp-${initialExpense.id}`
      : `create-exp-${fixedProjectId ?? 'global'}`

  return (
    <ExpenseFormBody
      key={formKey}
      mode={mode}
      initialExpense={initialExpense}
      fixedProjectId={fixedProjectId}
      projects={projects}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

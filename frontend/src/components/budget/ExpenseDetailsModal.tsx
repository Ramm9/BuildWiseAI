import {
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Pencil,
  Receipt,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import type { Expense, PaymentStatus } from '../../types/budget'
import type { Project } from '../../types/project'
import { formatDisplayDate, formatInrExact } from '../projects/projectStatusStyles'
import {
  ALL_PAYMENT_STATUSES,
  PAYMENT_STATUS_BADGE_CLASS,
} from './budgetMath'

interface ExpenseDetailsModalProps {
  expense: Expense | null
  project: Project | null
  onClose: () => void
  onEdit: (expense: Expense) => void
  onUpdatePaymentStatus: (expenseId: string, status: PaymentStatus) => void
  onDelete: (expense: Expense) => void
  onOpenProject?: (projectId: string) => void
}

export function ExpenseDetailsModal({
  expense,
  project,
  onClose,
  onEdit,
  onUpdatePaymentStatus,
  onDelete,
  onOpenProject,
}: ExpenseDetailsModalProps) {
  useEffect(() => {
    if (!expense) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [expense, onClose])

  if (!expense) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-details-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#F0F4FF] px-2.5 py-0.5 text-xs font-semibold text-[#215DE9]">
                {expense.id}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${PAYMENT_STATUS_BADGE_CLASS[expense.paymentStatus]}`}
              >
                {expense.paymentStatus}
              </span>
              <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                {expense.category}
              </span>
            </div>

            <h2
              id="expense-details-modal-title"
              className="mt-2 text-base font-semibold text-[#18213B] sm:text-lg"
            >
              {expense.title}
            </h2>

            {project && (
              <div className="mt-1 flex items-center gap-2 text-xs text-[#64748B]">
                <Building2 className="h-3.5 w-3.5 text-[#215DE9]" />
                {onOpenProject ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenProject(project.id)
                    }}
                    className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                  >
                    {project.name} ({project.id})
                  </button>
                ) : (
                  <span className="font-medium text-[#18213B]">
                    {project.name} ({project.id})
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close expense details"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Amount highlight */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE5F7] bg-[#F7F9FF] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
                <Receipt className="h-4 w-4" />
              </span>
              <div>
                <span className="text-[11px] font-medium text-[#64748B]">
                  Recorded Expense Amount
                </span>
                <p className="text-xl font-bold text-[#18213B]">
                  {formatInrExact(expense.amount)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-medium text-[#64748B]">
                Vendor
              </span>
              <p className="text-xs font-semibold text-[#18213B]">
                {expense.vendorName}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Description & Notes
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#18213B] sm:text-sm">
              {expense.description || 'No description provided.'}
            </p>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-[#E7ECF3] bg-white p-4 sm:grid-cols-2">
            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Expense Date
              </span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{formatDisplayDate(expense.expenseDate)}</span>
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Payment Due Date
              </span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{formatDisplayDate(expense.dueDate)}</span>
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Payment Method
              </span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                <CreditCard className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{expense.paymentMethod}</span>
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Invoice / Reference Number
              </span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#18213B]">
                <FileText className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{expense.referenceNumber}</span>
              </p>
            </div>
          </div>

          {/* Payment status quick actions */}
          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#18213B]">
              Update Payment Status
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ALL_PAYMENT_STATUSES.map((statusOption) => {
                const isCurrent = expense.paymentStatus === statusOption
                return (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() =>
                      onUpdatePaymentStatus(expense.id, statusOption)
                    }
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#215DE9] text-white shadow-xs'
                        : 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B] hover:border-[#AFC5FF] hover:text-[#18213B]'
                    }`}
                  >
                    {statusOption}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={() => onDelete(expense)}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Expense</span>
          </button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(expense)}
              className="bw-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Expense</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import {
  CheckCircle2,
  Clock,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Expense, PaymentStatus } from '../../types/budget'
import type { Project } from '../../types/project'
import { formatDisplayDate, formatInrExact } from '../projects/projectStatusStyles'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import {
  ALL_PAYMENT_STATUSES,
  PAYMENT_STATUS_BADGE_CLASS,
} from './budgetMath'

interface ExpensesTableProps {
  expenses: Expense[]
  projects: Project[]
  hideProjectColumn?: boolean
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onCreateExpense?: () => void
  onViewExpenseDetails: (expense: Expense) => void
  onEditExpense: (expense: Expense) => void
  onUpdatePaymentStatus: (expenseId: string, status: PaymentStatus) => void
  onDeleteExpense: (expense: Expense) => void
  onOpenProjectDetails?: (projectId: string) => void
}

export function ExpensesTable({
  expenses,
  projects,
  hideProjectColumn = false,
  hasActiveFilters = false,
  onClearFilters,
  onCreateExpense,
  onViewExpenseDetails,
  onEditExpense,
  onUpdatePaymentStatus,
  onDeleteExpense,
  onOpenProjectDetails,
}: ExpensesTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openMenuId) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpenMenuId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openMenuId])

  const projectMap = new Map(projects.map((item) => [item.id, item]))
  const colSpan = hideProjectColumn ? 8 : 9

  return (
    <div ref={containerRef} className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
            <th className={`${STICKY_COL1_BASE['100']} py-2.5 pl-3 pr-2 sm:z-20`}>
              Expense ID
            </th>
            <th
              className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['100']}`}
            >
              Expense Title
            </th>
            {!hideProjectColumn && <th className="px-3 py-2.5">Project</th>}
            <th className="px-3 py-2.5">Category</th>
            <th className="px-3 py-2.5">Vendor</th>
            <th className="px-3 py-2.5">Expense Date</th>
            <th className="px-3 py-2.5">Amount</th>
            <th className="px-3 py-2.5">Payment Status</th>
            <th className={`${STICKY_ACTIONS_BASE} py-2.5 pl-2 pr-3 text-right sm:z-20`}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
          {expenses.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-12 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
                    <Receipt className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#18213B]">
                    {hasActiveFilters
                      ? 'No expenses match your filters'
                      : 'No expense records recorded yet'}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Adjust or clear your active search and filter criteria to view matching records.'
                      : 'Record supplier invoices, contractor bills, or equipment rentals to track spending.'}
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
                    {onCreateExpense && (
                      <button
                        type="button"
                        onClick={onCreateExpense}
                        className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Expense</span>
                      </button>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            expenses.map((expense, index) => {
              const project = projectMap.get(expense.projectId)
              const isMenuOpen = openMenuId === expense.id
              const openUpward =
                expenses.length >= 3 && index >= expenses.length - 2
              const surface = getStickyRowSurface(
                expense.paymentStatus === 'Overdue' ? 'alert' : 'default',
              )

              return (
                <tr
                  key={expense.id}
                  className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                >
                  <td
                    className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['100']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewExpenseDetails(expense)}
                      className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                    >
                      {expense.id}
                    </button>
                  </td>

                  <td
                    className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-3 sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewExpenseDetails(expense)}
                      className="group w-full min-w-0 cursor-pointer text-left"
                    >
                      <span className="line-clamp-2 font-semibold text-[#18213B] group-hover:text-[#215DE9]">
                        {expense.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#64748B]">
                        Ref: {expense.referenceNumber} · {expense.paymentMethod}
                      </span>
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
                        <span className="text-[#64748B]">
                          {expense.projectId}
                        </span>
                      )}
                    </td>
                  )}

                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                      {expense.category}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                    {expense.vendorName}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="block text-[#18213B]">
                      {formatDisplayDate(expense.expenseDate)}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      Due {formatDisplayDate(expense.dueDate)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#18213B]">
                    {formatInrExact(expense.amount)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${PAYMENT_STATUS_BADGE_CLASS[expense.paymentStatus]}`}
                    >
                      {expense.paymentStatus}
                    </span>
                  </td>

                  <td className={getStickyActionsCellClass(surface.stickyBg, isMenuOpen)}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === expense.id ? null : expense.id,
                        )
                      }
                      aria-label={`Actions for ${expense.title}`}
                      aria-expanded={isMenuOpen}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors duration-150 hover:bg-[#F0F4FF] hover:text-[#18213B]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className={`surface-card-elevated absolute right-3 z-30 w-48 rounded-[12px] p-1.5 text-left ${
                          openUpward ? 'bottom-10' : 'top-10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onViewExpenseDetails(expense)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onEditExpense(expense)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          <span>Edit Expense</span>
                        </button>

                        <div className="my-1 border-t border-[#E7ECF3]" />

                        {ALL_PAYMENT_STATUSES.filter(
                          (statusOpt) => statusOpt !== expense.paymentStatus,
                        ).map((statusOpt) => (
                          <button
                            key={statusOpt}
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null)
                              onUpdatePaymentStatus(expense.id, statusOpt)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                          >
                            {statusOpt === 'Paid' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 text-[#215DE9]" />
                            )}
                            <span>Mark {statusOpt}</span>
                          </button>
                        ))}

                        <div className="my-1 border-t border-[#E7ECF3]" />

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onDeleteExpense(expense)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Expense</span>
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

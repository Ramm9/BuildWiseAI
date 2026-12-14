import {
  CheckCircle2,
  History,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Sliders,
  TrendingDown,
  Wallet,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type {
  BudgetAdjustment,
  BudgetAdjustmentFormValues,
  Expense,
  ExpenseCategory,
  ExpenseFormValues,
  PaymentStatus,
} from '../../types/budget'
import type { Project } from '../../types/project'
import { ProjectBudgetCharts } from '../budget/BudgetAnalyticsCharts'
import { DeleteExpenseConfirmModal } from '../budget/DeleteExpenseConfirmModal'
import { ExpenseDetailsModal } from '../budget/ExpenseDetailsModal'
import { ExpenseFormModal } from '../budget/ExpenseFormModal'
import { ExpensesTable } from '../budget/ExpensesTable'
import { ManageBudgetModal } from '../budget/ManageBudgetModal'
import {
  ALL_EXPENSE_CATEGORIES,
  ALL_PAYMENT_STATUSES,
  BUDGET_HEALTH_BADGE_CLASS,
  calculateProjectBudgetMetrics,
} from '../budget/budgetMath'
import { formatInrCompact, formatInrExact } from './projectStatusStyles'

type ExpenseSortOption =
  | 'date-desc'
  | 'date-asc'
  | 'amount-desc'
  | 'amount-asc'

interface ProjectBudgetTabProps {
  project: Project
  allProjects: Project[]
  expenses: Expense[]
  budgetAdjustments: BudgetAdjustment[]
  onCreateExpense: (values: ExpenseFormValues) => Expense
  onEditExpense: (expenseId: string, values: ExpenseFormValues) => void
  onUpdatePaymentStatus: (expenseId: string, status: PaymentStatus) => void
  onDeleteExpense: (expenseId: string) => void
  onAdjustProjectBudget: (
    values: BudgetAdjustmentFormValues,
  ) => BudgetAdjustment | null
}

export function ProjectBudgetTab({
  project,
  allProjects,
  expenses,
  budgetAdjustments,
  onCreateExpense,
  onEditExpense,
  onUpdatePaymentStatus,
  onDeleteExpense,
  onAdjustProjectBudget,
}: ProjectBudgetTabProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>(
    'All',
  )
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'All' | PaymentStatus
  >('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState<ExpenseSortOption>('date-desc')

  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(
    null,
  )
  const [expenseFormState, setExpenseFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Expense | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const metrics = useMemo(
    () => calculateProjectBudgetMetrics(project.estimatedBudget, expenses),
    [project.estimatedBudget, expenses],
  )

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = expenses.filter((expense) => {
      if (categoryFilter !== 'All' && expense.category !== categoryFilter) {
        return false
      }
      if (
        paymentStatusFilter !== 'All' &&
        expense.paymentStatus !== paymentStatusFilter
      ) {
        return false
      }
      if (dateFrom && expense.expenseDate < dateFrom) return false
      if (dateTo && expense.expenseDate > dateTo) return false
      if (query) {
        const matchesQuery =
          expense.title.toLowerCase().includes(query) ||
          expense.id.toLowerCase().includes(query) ||
          expense.vendorName.toLowerCase().includes(query) ||
          expense.referenceNumber.toLowerCase().includes(query)
        if (!matchesQuery) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.expenseDate.localeCompare(b.expenseDate)
        case 'amount-desc':
          return b.amount - a.amount
        case 'amount-asc':
          return a.amount - b.amount
        case 'date-desc':
        default:
          return b.expenseDate.localeCompare(a.expenseDate)
      }
    })
  }, [
    expenses,
    categoryFilter,
    paymentStatusFilter,
    dateFrom,
    dateTo,
    search,
    sortBy,
  ])

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'All' ||
    paymentStatusFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortBy !== 'date-desc'

  const handleClearFilters = () => {
    setSearch('')
    setCategoryFilter('All')
    setPaymentStatusFilter('All')
    setDateFrom('')
    setDateTo('')
    setSortBy('date-desc')
  }

  const selectedExpense = selectedExpenseId
    ? expenses.find((item) => item.id === selectedExpenseId) ?? null
    : null

  return (
    <div role="tabpanel" className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header Action Strip */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[#18213B]">
              Project Budget Summary
            </h3>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${BUDGET_HEALTH_BADGE_CLASS[metrics.status]}`}
            >
              {metrics.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Financial figures and expenses synchronize automatically with the global Budget & Expenses module.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsBudgetModalOpen(true)}
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <Sliders className="h-3.5 w-3.5 text-[#215DE9]" />
            <span>Manage Budget</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setExpenseFormState({ isOpen: true, mode: 'create', target: null })
            }
            className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div
          className="surface-card p-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Allocated Budget
            </span>
            <Wallet className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {formatInrCompact(metrics.allocated)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {formatInrExact(metrics.allocated)}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Amount Spent
            </span>
            <Receipt className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {formatInrCompact(metrics.spent)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            From {expenses.length} expense record
            {expenses.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Remaining Budget
            </span>
            <TrendingDown
              className={`h-4 w-4 ${
                metrics.remaining < 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            />
          </div>
          <p
            className={`mt-2 text-2xl font-semibold ${
              metrics.remaining < 0 ? 'text-red-600' : 'text-[#18213B]'
            }`}
          >
            {formatInrCompact(metrics.remaining)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {formatInrExact(metrics.remaining)}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Budget Utilization
            </span>
            <Percent className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {metrics.utilizationPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Status: {metrics.status}
          </p>
        </div>
      </div>

      {/* Project Budget Analytics */}
      <ProjectBudgetCharts project={project} expenses={expenses} />

      {/* Project Expense History */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#18213B]">
              Project Expense History
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Manage and audit expenses logged specifically against {project.name}
            </p>
          </div>
        </div>

        {/* Project Expense Filters */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expenses..."
                aria-label="Search project expenses"
                className="bw-input w-full py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | ExpenseCategory)
                }
                aria-label="Filter project expenses by category"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Categories</option>
                {ALL_EXPENSE_CATEGORIES.map((categoryOpt) => (
                  <option key={categoryOpt} value={categoryOpt}>
                    {categoryOpt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={paymentStatusFilter}
                onChange={(e) =>
                  setPaymentStatusFilter(
                    e.target.value as 'All' | PaymentStatus,
                  )
                }
                aria-label="Filter project expenses by payment status"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Statuses</option>
                {ALL_PAYMENT_STATUSES.map((statusOpt) => (
                  <option key={statusOpt} value={statusOpt}>
                    {statusOpt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <span>From:</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Project expense start date filter"
                  className="bw-input h-8 w-auto px-2 py-1 text-xs"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <span>To:</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Project expense end date filter"
                  className="bw-input h-8 w-auto px-2 py-1 text-xs"
                />
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ExpenseSortOption)}
                aria-label="Sort project expenses"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              >
                <option value="date-desc">Sort: Date (Newest)</option>
                <option value="date-asc">Sort: Date (Oldest)</option>
                <option value="amount-desc">Sort: Amount (High to Low)</option>
                <option value="amount-asc">Sort: Amount (Low to High)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex cursor-pointer items-center gap-1 self-start rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <ExpensesTable
            expenses={filteredExpenses}
            projects={allProjects}
            hideProjectColumn
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onCreateExpense={() =>
              setExpenseFormState({
                isOpen: true,
                mode: 'create',
                target: null,
              })
            }
            onViewExpenseDetails={(expense) =>
              setSelectedExpenseId(expense.id)
            }
            onEditExpense={(expense) =>
              setExpenseFormState({
                isOpen: true,
                mode: 'edit',
                target: expense,
              })
            }
            onUpdatePaymentStatus={(expenseId, status) => {
              onUpdatePaymentStatus(expenseId, status)
              setFeedback(
                `Payment status for ${expenseId} updated to ${status}.`,
              )
            }}
            onDeleteExpense={(expense) => setDeleteTarget(expense)}
          />
        </div>
      </section>

      {/* Project Budget Adjustments History */}
      {budgetAdjustments.length > 0 && (
        <section className="surface-card p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <History className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#18213B]">
                Project Budget Adjustment Log
              </h3>
              <p className="text-xs text-[#64748B]">
                Historical allocation changes approved for {project.name}
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            {budgetAdjustments.map((adj) => (
              <div
                key={adj.id}
                className="flex flex-col gap-2 rounded-xl border border-[#E7ECF3] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#F0F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                      {adj.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        adj.delta >= 0
                          ? 'bg-[#63D2A1]/20 text-emerald-800'
                          : 'bg-[#FECE0A]/25 text-amber-900'
                      }`}
                    >
                      {adj.delta >= 0 ? '+' : ''}
                      {formatInrCompact(adj.delta)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">{adj.reason}</p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs font-semibold text-[#18213B]">
                    {formatInrCompact(adj.previousBudget)} →{' '}
                    {formatInrCompact(adj.revisedBudget)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    {adj.adjustedBy} · {adj.adjustedAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <ExpenseDetailsModal
        expense={selectedExpense}
        project={project}
        onClose={() => setSelectedExpenseId(null)}
        onEdit={(expense) => {
          setSelectedExpenseId(null)
          setExpenseFormState({
            isOpen: true,
            mode: 'edit',
            target: expense,
          })
        }}
        onUpdatePaymentStatus={(expenseId, status) => {
          onUpdatePaymentStatus(expenseId, status)
          setFeedback(`Payment status for ${expenseId} updated to ${status}.`)
        }}
        onDelete={(expense) => setDeleteTarget(expense)}
      />

      <ExpenseFormModal
        isOpen={expenseFormState.isOpen}
        mode={expenseFormState.mode}
        initialExpense={expenseFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
        onClose={() =>
          setExpenseFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (expenseFormState.mode === 'create') {
            const created = onCreateExpense(values)
            setFeedback(
              `Expense "${created.title}" (${created.id}) added for ${project.name}.`,
            )
          } else if (expenseFormState.target) {
            onEditExpense(expenseFormState.target.id, values)
            setFeedback(`Updated expense "${values.title}".`)
          }
          setExpenseFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      <ManageBudgetModal
        isOpen={isBudgetModalOpen}
        projects={allProjects}
        expenses={expenses}
        fixedProjectId={project.id}
        onClose={() => setIsBudgetModalOpen(false)}
        onSubmit={(values) => {
          const adjustment = onAdjustProjectBudget(values)
          if (adjustment) {
            setFeedback(
              `Allocated budget revised to ${formatInrCompact(adjustment.revisedBudget)}.`,
            )
          }
          setIsBudgetModalOpen(false)
        }}
      />

      <DeleteExpenseConfirmModal
        expense={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          onDeleteExpense(deleteTarget.id)
          if (selectedExpenseId === deleteTarget.id) {
            setSelectedExpenseId(null)
          }
          setFeedback(
            `Deleted expense "${deleteTarget.title}" (${deleteTarget.id}).`,
          )
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

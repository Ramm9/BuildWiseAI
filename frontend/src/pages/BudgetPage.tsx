import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Eye,
  History,
  MoreHorizontal,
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
import { useEffect, useMemo, useRef, useState } from 'react'
import { BudgetAnalyticsGrid } from '../components/budget/BudgetAnalyticsCharts'
import { DeleteExpenseConfirmModal } from '../components/budget/DeleteExpenseConfirmModal'
import { ExpenseDetailsModal } from '../components/budget/ExpenseDetailsModal'
import { ExpenseFormModal } from '../components/budget/ExpenseFormModal'
import { ExpensesTable } from '../components/budget/ExpensesTable'
import { ManageBudgetModal } from '../components/budget/ManageBudgetModal'
import {
  ALL_EXPENSE_CATEGORIES,
  ALL_PAYMENT_STATUSES,
  BUDGET_HEALTH_BADGE_CLASS,
  BUDGET_HEALTH_BAR_CLASS,
  buildProjectBudgetBreakdown,
  calculatePortfolioBudgetSummary,
} from '../components/budget/budgetMath'
import { formatInrCompact, formatInrExact } from '../components/projects/projectStatusStyles'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../components/shared/tableStickyStyles'
import type {
  BudgetAdjustment,
  BudgetAdjustmentFormValues,
  Expense,
  ExpenseCategory,
  ExpenseFormValues,
  PaymentStatus,
} from '../types/budget'
import type { Project } from '../types/project'

type ExpenseSortOption =
  | 'date-desc'
  | 'date-asc'
  | 'amount-desc'
  | 'amount-asc'

interface BudgetPageProps {
  projects: Project[]
  expenses: Expense[]
  budgetAdjustments: BudgetAdjustment[]
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
  onCreateExpense: (values: ExpenseFormValues) => Expense
  onEditExpense: (expenseId: string, values: ExpenseFormValues) => void
  onUpdatePaymentStatus: (expenseId: string, status: PaymentStatus) => void
  onDeleteExpense: (expenseId: string) => void
  onAdjustProjectBudget: (
    values: BudgetAdjustmentFormValues,
  ) => BudgetAdjustment | null
}

export function BudgetPage({
  projects,
  expenses,
  budgetAdjustments,
  globalSearchQuery,
  onOpenProjectDetails,
  onCreateExpense,
  onEditExpense,
  onUpdatePaymentStatus,
  onDeleteExpense,
  onAdjustProjectBudget,
}: BudgetPageProps) {
  const [localSearch, setLocalSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState<string>('All')
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>(
    'All',
  )
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'All' | PaymentStatus
  >('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState<ExpenseSortOption>('date-desc')

  const [openProjectMenuId, setOpenProjectMenuId] = useState<string | null>(
    null,
  )
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(
    null,
  )
  const [expenseFormState, setExpenseFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Expense | null
    fixedProjectId: string | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
    fixedProjectId: null,
  })
  const [budgetModalState, setBudgetModalState] = useState<{
    isOpen: boolean
    fixedProjectId: string | null
  }>({
    isOpen: false,
    fixedProjectId: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const breakdownTableRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openProjectMenuId) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        breakdownTableRef.current &&
        event.target instanceof Node &&
        !breakdownTableRef.current.contains(event.target)
      ) {
        setOpenProjectMenuId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenProjectMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openProjectMenuId])

  const portfolio = useMemo(
    () => calculatePortfolioBudgetSummary(projects, expenses),
    [projects, expenses],
  )
  const projectBreakdown = useMemo(
    () => buildProjectBudgetBreakdown(projects, expenses),
    [projects, expenses],
  )

  const activeProjects = useMemo(
    () => projects.filter((item) => !item.archived),
    [projects],
  )
  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredExpenses = useMemo(() => {
    const activeProjectIds = new Set(activeProjects.map((item) => item.id))
    const list = expenses.filter((expense) => {
      if (!activeProjectIds.has(expense.projectId)) return false
      if (projectFilter !== 'All' && expense.projectId !== projectFilter) {
        return false
      }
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

      if (combinedSearch) {
        const projectName =
          projectMap.get(expense.projectId)?.name.toLowerCase() ?? ''
        const matchesQuery =
          expense.title.toLowerCase().includes(combinedSearch) ||
          expense.id.toLowerCase().includes(combinedSearch) ||
          expense.vendorName.toLowerCase().includes(combinedSearch) ||
          expense.referenceNumber.toLowerCase().includes(combinedSearch) ||
          projectName.includes(combinedSearch)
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
    activeProjects,
    projectFilter,
    categoryFilter,
    paymentStatusFilter,
    dateFrom,
    dateTo,
    combinedSearch,
    projectMap,
    sortBy,
  ])

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    projectFilter !== 'All' ||
    categoryFilter !== 'All' ||
    paymentStatusFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortBy !== 'date-desc'

  const handleClearFilters = () => {
    setLocalSearch('')
    setProjectFilter('All')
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
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#18213B] sm:text-2xl">
            Budget & Expenses
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            Monitor construction budgets, track expenses and maintain financial control across your projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setBudgetModalState({ isOpen: true, fixedProjectId: null })
            }
            className="bw-btn-secondary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold sm:text-sm"
          >
            <Sliders className="h-4 w-4 text-[#215DE9]" />
            <span>Manage Budget</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setExpenseFormState({
                isOpen: true,
                mode: 'create',
                target: null,
                fixedProjectId: null,
              })
            }
            className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4 Summary Statistics Cards */}
      <section
        aria-label="Portfolio financial statistics"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div
          className="surface-card p-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Total Allocated Budget
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {formatInrCompact(portfolio.totalAllocated)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Across {activeProjects.length} active projects (
            {formatInrExact(portfolio.totalAllocated)})
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Total Amount Spent
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {formatInrCompact(portfolio.totalSpent)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Paid: {formatInrCompact(portfolio.paidAmount)} · Open:{' '}
            {formatInrCompact(portfolio.pendingOrOverdueAmount)}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Remaining Budget
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                portfolio.remainingBudget < 0
                  ? 'bg-red-50 text-red-600'
                  : 'bg-[#63D2A1]/20 text-emerald-700'
              }`}
            >
              <TrendingDown className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-2.5 text-2xl font-semibold tracking-tight ${
              portfolio.remainingBudget < 0 ? 'text-red-600' : 'text-[#18213B]'
            }`}
          >
            {formatInrCompact(portfolio.remainingBudget)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {portfolio.remainingBudget >= 0
              ? 'Available committed headroom'
              : 'Portfolio spend exceeds total cap'}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Budget Utilization
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <Percent className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {portfolio.utilizationPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {portfolio.overBudgetCount > 0
              ? `${portfolio.overBudgetCount} over budget · ${portfolio.nearLimitCount} near limit`
              : `${portfolio.nearLimitCount} project${portfolio.nearLimitCount === 1 ? '' : 's'} near limit`}
          </p>
        </div>
      </section>

      {/* Budget Analytics Charts Grid */}
      <BudgetAnalyticsGrid
        projects={projects}
        expenses={expenses}
        totalAllocated={portfolio.totalAllocated}
      />

      {/* Project Budget Breakdown Table */}
      <section
        aria-label="Project budget breakdown"
        className="surface-card p-4 sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#18213B]">
                Project Budget Breakdown
              </h3>
              <p className="text-xs text-[#64748B]">
                Allocated budget, recorded spend, remaining margin, and threshold health per project
              </p>
            </div>
          </div>
        </div>

        <div ref={breakdownTableRef} className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                <th className={`${STICKY_COL1_BASE['104']} py-2.5 pl-3 pr-2 sm:z-20`}>
                  Project ID
                </th>
                <th
                  className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                >
                  Project Name
                </th>
                <th className="px-3 py-2.5">Location</th>
                <th className="px-3 py-2.5">Allocated Budget</th>
                <th className="px-3 py-2.5">Amount Spent</th>
                <th className="px-3 py-2.5">Remaining Budget</th>
                <th className="px-3 py-2.5">Utilization Percentage</th>
                <th className="px-3 py-2.5">Budget Status</th>
                <th className={`${STICKY_ACTIONS_BASE} py-2.5 pl-2 pr-3 text-right sm:z-20`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
              {projectBreakdown.map((row, index) => {
                const isMenuOpen = openProjectMenuId === row.project.id
                const openUpward =
                  projectBreakdown.length >= 3 &&
                  index >= projectBreakdown.length - 2
                const surface = getStickyRowSurface('default')

                return (
                  <tr
                    key={row.project.id}
                    className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                  >
                    <td
                      className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['104']} ${surface.stickyBg}`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProjectDetails(row.project.id)}
                        className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                      >
                        {row.project.id}
                      </button>
                    </td>

                    <td
                      className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-3 font-semibold text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProjectDetails(row.project.id)}
                        className="line-clamp-2 cursor-pointer text-left hover:text-[#215DE9]"
                      >
                        {row.project.name}
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                      {row.project.location}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 font-medium text-[#18213B]">
                      {formatInrCompact(row.allocated)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 font-medium text-[#18213B]">
                      {formatInrCompact(row.spent)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-3 py-3 font-semibold ${
                        row.remaining < 0 ? 'text-red-600' : 'text-[#18213B]'
                      }`}
                    >
                      {formatInrCompact(row.remaining)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F0F4FF]">
                          <div
                            className={`h-full rounded-full ${BUDGET_HEALTH_BAR_CLASS[row.status]}`}
                            style={{
                              width: `${Math.min(100, Math.max(2, row.utilizationPct))}%`,
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#18213B]">
                          {row.utilizationPct.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${BUDGET_HEALTH_BADGE_CLASS[row.status]}`}
                      >
                        {row.status}
                      </span>
                    </td>

                    <td className={getStickyActionsCellClass(surface.stickyBg, isMenuOpen)}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenProjectMenuId((prev) =>
                            prev === row.project.id ? null : row.project.id,
                          )
                        }
                        aria-label={`Budget actions for ${row.project.name}`}
                        aria-expanded={isMenuOpen}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F0F4FF] hover:text-[#18213B]"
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
                              setOpenProjectMenuId(null)
                              onOpenProjectDetails(row.project.id)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Project</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenProjectMenuId(null)
                              setBudgetModalState({
                                isOpen: true,
                                fixedProjectId: row.project.id,
                              })
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                          >
                            <Sliders className="h-3.5 w-3.5 text-[#64748B]" />
                            <span>Adjust Budget</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenProjectMenuId(null)
                              setExpenseFormState({
                                isOpen: true,
                                mode: 'create',
                                target: null,
                                fixedProjectId: row.project.id,
                              })
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#64748B]" />
                            <span>Add Expense</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expense Management Filters & Table */}
      <section aria-label="Expense management" className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <Receipt className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#18213B]">
                Expense Ledger
              </h3>
              <p className="text-xs text-[#64748B]">
                Filter vendor invoices, update payment statuses, and track dates across sites
              </p>
            </div>
          </div>

          {portfolio.overdueCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
              <AlertTriangle className="h-3 w-3" />
              <span>{portfolio.overdueCount} overdue payment(s)</span>
            </span>
          )}
        </div>

        {/* Filter Bar */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search expenses..."
                aria-label="Search expenses by title, ID, vendor, or reference"
                className="bw-input w-full py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter expenses by project"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Projects</option>
                {activeProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | ExpenseCategory)
                }
                aria-label="Filter expenses by category"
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

            <div className="lg:col-span-2">
              <select
                value={paymentStatusFilter}
                onChange={(e) =>
                  setPaymentStatusFilter(
                    e.target.value as 'All' | PaymentStatus,
                  )
                }
                aria-label="Filter expenses by payment status"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Payment Statuses</option>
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
              <span className="text-[#64748B]">
                Showing{' '}
                <strong className="font-semibold text-[#18213B]">
                  {filteredExpenses.length}
                </strong>{' '}
                expense{filteredExpenses.length === 1 ? '' : 's'}
              </span>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <span>From:</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Expense start date filter"
                  className="bw-input h-8 w-auto px-2 py-1 text-xs"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <span>To:</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Expense end date filter"
                  className="bw-input h-8 w-auto px-2 py-1 text-xs"
                />
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ExpenseSortOption)}
                aria-label="Sort expenses"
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
                className="inline-flex cursor-pointer items-center gap-1 self-start rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] transition-colors hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* 9-Column Expenses Table */}
        <div className="mt-4">
          <ExpensesTable
            expenses={filteredExpenses}
            projects={projects}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onCreateExpense={() =>
              setExpenseFormState({
                isOpen: true,
                mode: 'create',
                target: null,
                fixedProjectId: null,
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
                fixedProjectId: null,
              })
            }
            onUpdatePaymentStatus={(expenseId, status) => {
              onUpdatePaymentStatus(expenseId, status)
              setFeedbackMessage(
                `Payment status for ${expenseId} updated to ${status}.`,
              )
            }}
            onDeleteExpense={(expense) => setDeleteTarget(expense)}
            onOpenProjectDetails={onOpenProjectDetails}
          />
        </div>
      </section>

      {/* Budget Adjustments Audit History */}
      {budgetAdjustments.length > 0 && (
        <section
          aria-label="Budget adjustment history"
          className="surface-card p-4 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <History className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#18213B]">
                Budget Revision History
              </h3>
              <p className="text-xs text-[#64748B]">
                Audit trail of allocated budget adjustments across active projects
              </p>
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {budgetAdjustments.map((adj) => (
              <div
                key={adj.id}
                className="flex flex-col gap-2 rounded-xl border border-[#E7ECF3] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#F0F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                      {adj.id}
                    </span>
                    <span className="text-xs font-semibold text-[#18213B]">
                      {adj.projectName} ({adj.projectId})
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
        project={
          selectedExpense
            ? (projectMap.get(selectedExpense.projectId) ?? null)
            : null
        }
        onClose={() => setSelectedExpenseId(null)}
        onEdit={(expense) => {
          setSelectedExpenseId(null)
          setExpenseFormState({
            isOpen: true,
            mode: 'edit',
            target: expense,
            fixedProjectId: null,
          })
        }}
        onUpdatePaymentStatus={(expenseId, status) => {
          onUpdatePaymentStatus(expenseId, status)
          setFeedbackMessage(
            `Payment status for ${expenseId} updated to ${status}.`,
          )
        }}
        onDelete={(expense) => setDeleteTarget(expense)}
        onOpenProject={onOpenProjectDetails}
      />

      <ExpenseFormModal
        isOpen={expenseFormState.isOpen}
        mode={expenseFormState.mode}
        initialExpense={expenseFormState.target}
        fixedProjectId={expenseFormState.fixedProjectId}
        projects={projects}
        onClose={() =>
          setExpenseFormState({
            isOpen: false,
            mode: 'create',
            target: null,
            fixedProjectId: null,
          })
        }
        onSubmit={(values) => {
          if (expenseFormState.mode === 'create') {
            const created = onCreateExpense(values)
            setFeedbackMessage(
              `Expense "${created.title}" (${created.id} · ${formatInrCompact(created.amount)}) recorded.`,
            )
          } else if (expenseFormState.target) {
            onEditExpense(expenseFormState.target.id, values)
            setFeedbackMessage(
              `Updated expense "${values.title}" (${expenseFormState.target.id}).`,
            )
          }
          setExpenseFormState({
            isOpen: false,
            mode: 'create',
            target: null,
            fixedProjectId: null,
          })
        }}
      />

      <ManageBudgetModal
        isOpen={budgetModalState.isOpen}
        projects={projects}
        expenses={expenses}
        fixedProjectId={budgetModalState.fixedProjectId}
        onClose={() =>
          setBudgetModalState({ isOpen: false, fixedProjectId: null })
        }
        onSubmit={(values) => {
          const adjustment = onAdjustProjectBudget(values)
          if (adjustment) {
            setFeedbackMessage(
              `Allocated budget for "${adjustment.projectName}" updated to ${formatInrCompact(adjustment.revisedBudget)}.`,
            )
          }
          setBudgetModalState({ isOpen: false, fixedProjectId: null })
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
          setFeedbackMessage(
            `Deleted expense "${deleteTarget.title}" (${deleteTarget.id}).`,
          )
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

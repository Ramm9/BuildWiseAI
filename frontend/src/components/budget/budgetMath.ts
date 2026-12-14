import type {
  BudgetHealthStatus,
  Expense,
  ExpenseCategory,
  PaymentMethod,
  PaymentStatus,
} from '../../types/budget'
import type { Project } from '../../types/project'

export const ALL_EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Materials',
  'Labour',
  'Equipment',
  'Transportation',
  'Engineering',
  'Permits & Approvals',
  'Utilities',
  'Other',
]

export const ALL_PAYMENT_STATUSES: readonly PaymentStatus[] = [
  'Paid',
  'Pending',
  'Partially Paid',
  'Overdue',
]

export const ALL_PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Bank Transfer',
  'NEFT / RTGS',
  'Cheque',
  'UPI / Digital',
  'Corporate Card',
  'Cash',
]

export const PAYMENT_STATUS_BADGE_CLASS: Record<PaymentStatus, string> = {
  Paid: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  Pending: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  'Partially Paid': 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  Overdue: 'border border-red-200 bg-red-50 text-red-700',
}

export const BUDGET_HEALTH_BADGE_CLASS: Record<BudgetHealthStatus, string> = {
  'Within Budget': 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  'Near Limit': 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  'Over Budget': 'border border-red-200 bg-red-50 text-red-700',
}

export const BUDGET_HEALTH_BAR_CLASS: Record<BudgetHealthStatus, string> = {
  'Within Budget': 'bg-[#63D2A1]',
  'Near Limit': 'bg-[#FECE0A]',
  'Over Budget': 'bg-red-500',
}

export const EXPENSE_CATEGORY_COLOR: Record<ExpenseCategory, string> = {
  Materials: '#215DE9',
  Labour: '#63D2A1',
  Equipment: '#FECE0A',
  Transportation: '#0EA5E9',
  Engineering: '#6366F1',
  'Permits & Approvals': '#8B5CF6',
  Utilities: '#14B8A6',
  Other: '#64748B',
}

export interface ProjectBudgetMetrics {
  allocated: number
  spent: number
  remaining: number
  utilizationPct: number
  status: BudgetHealthStatus
}

export function calculateProjectBudgetMetrics(
  allocatedBudget: number,
  projectExpenses: Expense[],
): ProjectBudgetMetrics {
  const allocated =
    Number.isFinite(allocatedBudget) && allocatedBudget > 0 ? allocatedBudget : 0

  const spent = projectExpenses.reduce((sum, item) => {
    const safeAmount =
      Number.isFinite(item.amount) && item.amount > 0 ? item.amount : 0
    return sum + safeAmount
  }, 0)

  const remaining = allocated - spent

  let utilizationPct = 0
  if (allocated > 0) {
    utilizationPct = (spent / allocated) * 100
  } else if (spent > 0) {
    utilizationPct = 100
  }

  let status: BudgetHealthStatus = 'Within Budget'
  if (spent > allocated) {
    status = 'Over Budget'
  } else if (utilizationPct >= 85) {
    status = 'Near Limit'
  }

  return {
    allocated,
    spent,
    remaining,
    utilizationPct,
    status,
  }
}

export interface PortfolioBudgetSummary {
  totalAllocated: number
  totalSpent: number
  remainingBudget: number
  utilizationPct: number
  paidAmount: number
  pendingOrOverdueAmount: number
  overdueCount: number
  nearLimitCount: number
  overBudgetCount: number
}

export function calculatePortfolioBudgetSummary(
  projects: Project[],
  expenses: Expense[],
): PortfolioBudgetSummary {
  const activeProjects = projects.filter((item) => !item.archived)
  const activeIds = new Set(activeProjects.map((item) => item.id))
  const activeExpenses = expenses.filter((item) => activeIds.has(item.projectId))

  const totalAllocated = activeProjects.reduce((sum, item) => {
    const safe =
      Number.isFinite(item.estimatedBudget) && item.estimatedBudget > 0
        ? item.estimatedBudget
        : 0
    return sum + safe
  }, 0)

  const totalSpent = activeExpenses.reduce((sum, item) => {
    const safe = Number.isFinite(item.amount) && item.amount > 0 ? item.amount : 0
    return sum + safe
  }, 0)

  const remainingBudget = totalAllocated - totalSpent
  const utilizationPct =
    totalAllocated > 0
      ? (totalSpent / totalAllocated) * 100
      : totalSpent > 0
        ? 100
        : 0

  const paidAmount = activeExpenses
    .filter((item) => item.paymentStatus === 'Paid')
    .reduce((sum, item) => sum + item.amount, 0)

  const pendingOrOverdueAmount = totalSpent - paidAmount
  const overdueCount = activeExpenses.filter(
    (item) => item.paymentStatus === 'Overdue',
  ).length

  let nearLimitCount = 0
  let overBudgetCount = 0
  for (const project of activeProjects) {
    const metrics = calculateProjectBudgetMetrics(
      project.estimatedBudget,
      activeExpenses.filter((item) => item.projectId === project.id),
    )
    if (metrics.status === 'Over Budget') overBudgetCount += 1
    else if (metrics.status === 'Near Limit') nearLimitCount += 1
  }

  return {
    totalAllocated,
    totalSpent,
    remainingBudget,
    utilizationPct,
    paidAmount,
    pendingOrOverdueAmount,
    overdueCount,
    nearLimitCount,
    overBudgetCount,
  }
}

export interface ProjectBudgetBreakdownRow {
  project: Project
  allocated: number
  spent: number
  remaining: number
  utilizationPct: number
  status: BudgetHealthStatus
  expenseCount: number
}

export function buildProjectBudgetBreakdown(
  projects: Project[],
  expenses: Expense[],
): ProjectBudgetBreakdownRow[] {
  return projects
    .filter((item) => !item.archived)
    .map((project) => {
      const projectExpenses = expenses.filter(
        (expense) => expense.projectId === project.id,
      )
      const metrics = calculateProjectBudgetMetrics(
        project.estimatedBudget,
        projectExpenses,
      )
      return {
        project,
        allocated: metrics.allocated,
        spent: metrics.spent,
        remaining: metrics.remaining,
        utilizationPct: metrics.utilizationPct,
        status: metrics.status,
        expenseCount: projectExpenses.length,
      }
    })
}

export interface MonthlyExpenseTrendPoint {
  monthKey: string
  label: string
  actualSpent: number
  paidSpent: number
  plannedBaseline: number
}

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
})

export function buildMonthlyExpenseSeries(
  expenses: Expense[],
  totalAllocatedBudget = 0,
): MonthlyExpenseTrendPoint[] {
  const byMonth = new Map<string, { total: number; paid: number }>()
  for (const expense of expenses) {
    if (!/^\d{4}-\d{2}/.test(expense.expenseDate)) continue
    const monthKey = expense.expenseDate.slice(0, 7)
    const entry = byMonth.get(monthKey) ?? { total: 0, paid: 0 }
    const amount = Number.isFinite(expense.amount) ? expense.amount : 0
    entry.total += amount
    if (expense.paymentStatus === 'Paid') {
      entry.paid += amount
    }
    byMonth.set(monthKey, entry)
  }

  const keys = Array.from(byMonth.keys()).sort()
  if (keys.length === 0) return []

  const monthlyBaseline =
    totalAllocatedBudget > 0
      ? Math.round(totalAllocatedBudget / Math.max(6, keys.length * 1.6))
      : 0

  return keys.map((monthKey) => {
    const entry = byMonth.get(monthKey)!
    const date = new Date(`${monthKey}-01T00:00:00Z`)
    const label = Number.isNaN(date.getTime())
      ? monthKey
      : MONTH_LABEL_FORMATTER.format(date)
    return {
      monthKey,
      label,
      actualSpent: entry.total,
      paidSpent: entry.paid,
      plannedBaseline:
        monthlyBaseline > 0 ? monthlyBaseline : Math.round(entry.total * 1.1),
    }
  })
}

export interface CategoryDistributionItem {
  category: ExpenseCategory
  amount: number
  percentage: number
  count: number
  color: string
}

export function buildCategoryDistribution(
  expenses: Expense[],
): CategoryDistributionItem[] {
  const totals = new Map<ExpenseCategory, { amount: number; count: number }>()
  let grandTotal = 0

  for (const expense of expenses) {
    const amount =
      Number.isFinite(expense.amount) && expense.amount > 0 ? expense.amount : 0
    grandTotal += amount
    const existing = totals.get(expense.category) ?? { amount: 0, count: 0 }
    existing.amount += amount
    existing.count += 1
    totals.set(expense.category, existing)
  }

  return Array.from(totals.entries())
    .map(([category, data]) => ({
      category,
      amount: data.amount,
      percentage: grandTotal > 0 ? (data.amount / grandTotal) * 100 : 0,
      count: data.count,
      color: EXPENSE_CATEGORY_COLOR[category],
    }))
    .sort((a, b) => b.amount - a.amount)
}

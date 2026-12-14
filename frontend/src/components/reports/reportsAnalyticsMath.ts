import type { Expense } from '../../types/budget'
import type { ProjectStatus } from '../../types/dashboard'
import type { ProjectDocument } from '../../types/document'
import type { MaterialWithStock, StockTransaction } from '../../types/material'
import type { Project } from '../../types/project'
import type { ReportCategoryId, ReportFilterCriteria } from '../../types/reports'
import type { SiteIssue, SiteProgressReport } from '../../types/siteProgress'
import type { Milestone, Task } from '../../types/task'
import type { ProjectTeamAssignment, TeamMember } from '../../types/team'
import {
  buildCategoryDistribution,
  buildMonthlyExpenseSeries,
  buildProjectBudgetBreakdown,
  calculatePortfolioBudgetSummary,
} from '../budget/budgetMath'
import {
  buildStockByCategory,
  buildUsageByProject,
  calculateInventoryKpiSummary,
  computeMaterialStockMetrics,
} from '../materials/inventoryMath'
import { getLatestReportByProject } from '../siteProgress/siteProgressUtils'
import {
  getMilestoneTaskSummary,
  isTaskOverdue,
} from '../tasks/taskStatusStyles'
import { getMemberTaskStats } from '../team/teamStatusStyles'

export const REPORT_CATEGORIES: Array<{
  id: ReportCategoryId
  label: string
  shortLabel: string
  description: string
}> = [
  {
    id: 'project-performance',
    label: 'Project Performance',
    shortLabel: 'Projects',
    description:
      'Baseline vs field-reported progress, milestone completion, status distribution, and upcoming deadlines.',
  },
  {
    id: 'financial',
    label: 'Financial Report',
    shortLabel: 'Financial',
    description:
      'Allocated budgets, actual expenses, remaining funds, monthly burn trends, and category spend.',
  },
  {
    id: 'task-performance',
    label: 'Task Performance',
    shortLabel: 'Tasks',
    description:
      'Completed, pending, in-progress, and overdue tasks alongside priority and project completion.',
  },
  {
    id: 'inventory',
    label: 'Inventory Report',
    shortLabel: 'Inventory',
    description:
      'Unit-safe material availability, low/out-of-stock alerts, stock movements, and category stock distribution.',
  },
  {
    id: 'site-progress',
    label: 'Site Progress Report',
    shortLabel: 'Site Progress',
    description:
      'Daily field progress reports, reported delays, site issues by severity/status, and site activities.',
  },
  {
    id: 'team-performance',
    label: 'Team Performance',
    shortLabel: 'Team',
    description:
      'Workforce involvement, project assignments, workload distribution, and task completion per member.',
  },
]

export function isDateInRange(
  isoDate: string,
  dateFrom: string,
  dateTo: string,
): boolean {
  if (!isoDate) return !dateFrom && !dateTo
  if (dateFrom && isoDate < dateFrom) return false
  if (dateTo && isoDate > dateTo) return false
  return true
}

export interface ProjectPerformanceRow {
  project: Project
  baselineProgress: number
  fieldReportedProgress: number | null
  fieldReportDate: string | null
  taskCompletionPct: number
  completedTasks: number
  totalTasks: number
  completedMilestones: number
  pendingMilestones: number
  totalMilestones: number
}

export interface TaskPerformanceProjectRow {
  project: Project
  total: number
  completed: number
  inProgress: number
  pending: number
  overdue: number
  completionPct: number
}

export interface InventoryPeriodRow {
  material: MaterialWithStock
  projectName: string
  periodReceived: number
  periodUsed: number
  periodTransactionCount: number
}

export interface TeamPerformanceRow {
  member: TeamMember
  assignedProjectsCount: number
  assignedProjectNames: string[]
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  pendingTasks: number
  overdueTasks: number
  completionPct: number
}

export interface ComputedReportsData {
  scopedProjects: Project[]
  archivedProjectsExcluded: number
  archivedMaterialsExcluded: number
  archivedMembersExcluded: number
  hasDateFilter: boolean

  // Overview KPIs (aligned across canonical modules)
  overview: {
    totalProjects: number
    overallBaselineCompletionPct: number
    averageFieldReportedProgress: number | null
    overallTaskCompletionPct: number
    totalBudgetAllocated: number
    totalBudgetSpent: number
    budgetUtilizationPct: number
    completedTasksCount: number
    totalTasksCount: number
    overdueTasksCount: number
    openSiteIssuesCount: number
    highSeverityOpenIssuesCount: number
    documentsInScopeCount: number
  }

  // A. Project Performance
  projectPerformanceRows: ProjectPerformanceRow[]
  statusDistribution: Array<{
    status: ProjectStatus
    count: number
    percentage: number
    color: string
  }>
  milestoneOverview: {
    total: number
    completed: number
    inProgress: number
    pending: number
    upcomingDeadlines: Array<{
      id: string
      title: string
      projectId: string
      projectName: string
      targetDate: string
      status: string
      completionPct: number
      linkedTasksLabel: string
      kind: 'milestone' | 'project'
    }>
  }

  // B. Financial
  financialSummary: ReturnType<typeof calculatePortfolioBudgetSummary>
  projectBudgetRows: ReturnType<typeof buildProjectBudgetBreakdown>
  monthlyExpenseSeries: ReturnType<typeof buildMonthlyExpenseSeries>
  expenseCategoryDistribution: ReturnType<typeof buildCategoryDistribution>
  scopedExpensesCount: number

  // C. Task Performance
  scopedTasks: Task[]
  taskSummary: {
    total: number
    completed: number
    inProgress: number
    pending: number
    overdue: number
    completionPct: number
  }
  taskPriorityDistribution: Array<{
    priority: 'High' | 'Medium' | 'Low'
    count: number
    percentage: number
    color: string
  }>
  taskProjectRows: TaskPerformanceProjectRow[]

  // D. Inventory
  inventorySummary: ReturnType<typeof calculateInventoryKpiSummary>
  inventoryCategoryDistribution: ReturnType<typeof buildStockByCategory>
  inventoryUsageByProject: ReturnType<typeof buildUsageByProject>
  inventoryRows: InventoryPeriodRow[]
  scopedTransactionsCount: number

  // E. Site Progress
  scopedReports: SiteProgressReport[]
  scopedIssues: SiteIssue[]
  siteIssuesSummary: {
    openCount: number
    inProgressCount: number
    resolvedCount: number
    totalCount: number
  }
  issueSeverityDistribution: Array<{
    severity: 'High' | 'Medium' | 'Low'
    count: number
    percentage: number
    color: string
  }>
  siteProjectProgressRows: Array<{
    project: Project
    baselineProgress: number
    latestReport: SiteProgressReport | null
    reportsCount: number
    openIssuesCount: number
  }>
  recentSiteActivities: Array<{
    id: string
    projectId: string
    projectName: string
    title: string
    description: string
    timestamp: string
    actor: string
  }>

  // F. Team Performance
  teamSummary: {
    activeMembers: number
    availableMembers: number
    busyMembers: number
    onLeaveMembers: number
    assignedMembersCount: number
    totalAssignmentsCount: number
    totalAllocatedTasks: number
    completedAllocatedTasks: number
  }
  teamRows: TeamPerformanceRow[]
}

const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  Planning: '#6366F1',
  Active: '#215DE9',
  'On Track': '#63D2A1',
  'At Risk': '#FECE0A',
  Delayed: '#EF4444',
  Completed: '#10B981',
}

export interface ReportsInputDataset {
  projects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  expenses: Expense[]
  enrichedMaterials: MaterialWithStock[]
  stockTransactions: StockTransaction[]
  teamMembers: TeamMember[]
  projectAssignments: ProjectTeamAssignment[]
  siteReports: SiteProgressReport[]
  siteIssues: SiteIssue[]
  documents: ProjectDocument[]
  todayIso: string
}

export function computeCanonicalReportsData(
  dataset: ReportsInputDataset,
  criteria: ReportFilterCriteria,
): ComputedReportsData {
  const {
    projects,
    tasks,
    milestones,
    expenses,
    enrichedMaterials,
    stockTransactions,
    teamMembers,
    projectAssignments,
    siteReports,
    siteIssues,
    documents,
    todayIso,
  } = dataset

  const { projectId, statusFilter, dateFrom, dateTo } = criteria
  const hasDateFilter = Boolean(dateFrom || dateTo)

  // Always exclude archived records from active portfolio aggregations to prevent double counting
  const activeProjects = projects.filter((item) => !item.archived)
  const archivedProjectsExcluded = projects.length - activeProjects.length

  const scopedProjects = activeProjects.filter((project) => {
    if (projectId !== 'ALL' && project.id !== projectId) return false
    if (statusFilter !== 'All' && project.status !== statusFilter) return false
    return true
  })
  const scopedProjectIds = new Set(scopedProjects.map((p) => p.id))
  const projectMap = new Map(scopedProjects.map((p) => [p.id, p]))

  // Scoped child records filtered by project & optional date range
  const scopedTasks = tasks.filter(
    (task) =>
      scopedProjectIds.has(task.projectId) &&
      (!hasDateFilter || isDateInRange(task.dueDate, dateFrom, dateTo)),
  )

  const scopedMilestones = milestones.filter(
    (ms) =>
      scopedProjectIds.has(ms.projectId) &&
      (!hasDateFilter || isDateInRange(ms.targetDate, dateFrom, dateTo)),
  )

  const scopedExpenses = expenses.filter(
    (exp) =>
      scopedProjectIds.has(exp.projectId) &&
      (!hasDateFilter || isDateInRange(exp.expenseDate, dateFrom, dateTo)),
  )

  const scopedReports = [...siteReports]
    .filter(
      (rep) =>
        scopedProjectIds.has(rep.projectId) &&
        (!hasDateFilter || isDateInRange(rep.reportDate, dateFrom, dateTo)),
    )
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate))

  const scopedIssues = siteIssues.filter(
    (issue) =>
      scopedProjectIds.has(issue.projectId) &&
      (!hasDateFilter || isDateInRange(issue.reportedDate, dateFrom, dateTo)),
  )

  const scopedDocuments = documents.filter((doc) =>
    scopedProjectIds.has(doc.projectId),
  )

  // Active inventory & period-filtered stock transactions
  const activeMaterialsAll = enrichedMaterials.filter((m) => !m.archived)
  const archivedMaterialsExcluded =
    enrichedMaterials.length - activeMaterialsAll.length
  const scopedMaterials = activeMaterialsAll.filter((m) =>
    scopedProjectIds.has(m.projectId),
  )
  const scopedMaterialIds = new Set(scopedMaterials.map((m) => m.id))

  const scopedTransactions = stockTransactions.filter(
    (trx) =>
      scopedProjectIds.has(trx.projectId) &&
      scopedMaterialIds.has(trx.materialId) &&
      (!hasDateFilter || isDateInRange(trx.transactionDate, dateFrom, dateTo)),
  )

  // Overview KPIs
  const latestReportByProject = getLatestReportByProject(scopedReports)
  const overallBaselineCompletionPct =
    scopedProjects.length > 0
      ? Math.round(
          scopedProjects.reduce((sum, p) => sum + p.progress, 0) /
            scopedProjects.length,
        )
      : 0

  let fieldSum = 0
  let fieldCount = 0
  for (const latest of latestReportByProject.values()) {
    fieldSum += latest.reportedProgress
    fieldCount += 1
  }
  const averageFieldReportedProgress =
    fieldCount > 0 ? Math.round(fieldSum / fieldCount) : null

  const completedTasksCount = scopedTasks.filter(
    (t) => t.status === 'Completed',
  ).length
  const inProgressTasksCount = scopedTasks.filter(
    (t) => t.status === 'In Progress',
  ).length
  const pendingTasksCount = scopedTasks.filter(
    (t) => t.status === 'Pending',
  ).length
  const overdueTasksCount = scopedTasks.filter((t) =>
    isTaskOverdue(t, todayIso),
  ).length
  const overallTaskCompletionPct =
    scopedTasks.length > 0
      ? Math.round((completedTasksCount / scopedTasks.length) * 100)
      : 0

  const financialSummary = calculatePortfolioBudgetSummary(
    scopedProjects,
    scopedExpenses,
  )

  const openIssues = scopedIssues.filter((issue) => issue.status !== 'Resolved')
  const highSeverityOpenIssuesCount = openIssues.filter(
    (issue) => issue.severity === 'High',
  ).length

  // A. Project Performance
  const projectPerformanceRows: ProjectPerformanceRow[] = scopedProjects.map(
    (project) => {
      const pTasks = scopedTasks.filter((t) => t.projectId === project.id)
      const pDone = pTasks.filter((t) => t.status === 'Completed').length
      const pMilestones = scopedMilestones.filter(
        (m) => m.projectId === project.id,
      )
      const msDone = pMilestones.filter((m) => m.status === 'Completed').length
      const latestReport = latestReportByProject.get(project.id) ?? null

      return {
        project,
        baselineProgress: project.progress,
        fieldReportedProgress: latestReport
          ? latestReport.reportedProgress
          : null,
        fieldReportDate: latestReport ? latestReport.reportDate : null,
        taskCompletionPct:
          pTasks.length > 0 ? Math.round((pDone / pTasks.length) * 100) : 0,
        completedTasks: pDone,
        totalTasks: pTasks.length,
        completedMilestones: msDone,
        pendingMilestones: pMilestones.length - msDone,
        totalMilestones: pMilestones.length,
      }
    },
  )

  const statusCounts = new Map<ProjectStatus, number>()
  for (const p of scopedProjects) {
    statusCounts.set(p.status, (statusCounts.get(p.status) ?? 0) + 1)
  }
  const statusDistribution = (
    Object.keys(PROJECT_STATUS_COLORS) as ProjectStatus[]
  )
    .map((status) => {
      const count = statusCounts.get(status) ?? 0
      return {
        status,
        count,
        percentage:
          scopedProjects.length > 0
            ? (count / scopedProjects.length) * 100
            : 0,
        color: PROJECT_STATUS_COLORS[status],
      }
    })
    .filter((item) => item.count > 0)

  const msCompletedCount = scopedMilestones.filter(
    (m) => m.status === 'Completed',
  ).length
  const msInProgressCount = scopedMilestones.filter(
    (m) => m.status === 'In Progress',
  ).length
  const msPendingCount = scopedMilestones.filter(
    (m) => m.status === 'Pending',
  ).length

  const upcomingDeadlines = [
    ...scopedMilestones
      .filter((m) => m.status !== 'Completed')
      .map((m) => {
        const projTasks = scopedTasks.filter((t) => t.projectId === m.projectId)
        const summary = getMilestoneTaskSummary(m, projTasks)
        return {
          id: m.id,
          title: m.name,
          projectId: m.projectId,
          projectName: projectMap.get(m.projectId)?.name ?? m.projectId,
          targetDate: m.targetDate,
          status: m.status,
          completionPct: summary.completionPercentage,
          linkedTasksLabel: summary.hasLinkedTasks
            ? `${summary.completed}/${summary.total} tasks`
            : 'No linked tasks',
          kind: 'milestone' as const,
        }
      }),
    ...scopedProjects
      .filter((p) => p.status !== 'Completed')
      .map((p) => ({
        id: `${p.id}-handover`,
        title: `${p.name} Target Handover`,
        projectId: p.id,
        projectName: p.name,
        targetDate: p.expectedCompletionDate,
        status: p.status,
        completionPct: p.progress,
        linkedTasksLabel: 'Project Handover',
        kind: 'project' as const,
      })),
  ]
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .slice(0, 8)

  // B. Financial
  const projectBudgetRows = buildProjectBudgetBreakdown(
    scopedProjects,
    scopedExpenses,
  )

  const monthlyExpenseSeries = buildMonthlyExpenseSeries(
    scopedExpenses,
    financialSummary.totalAllocated,
  )
  const expenseCategoryDistribution = buildCategoryDistribution(scopedExpenses)

  // C. Task Performance
  const priorityColors: Record<'High' | 'Medium' | 'Low', string> = {
    High: '#EF4444',
    Medium: '#FECE0A',
    Low: '#64748B',
  }
  const taskPriorityDistribution = (['High', 'Medium', 'Low'] as const).map(
    (priority) => {
      const count = scopedTasks.filter((t) => t.priority === priority).length
      return {
        priority,
        count,
        percentage:
          scopedTasks.length > 0 ? (count / scopedTasks.length) * 100 : 0,
        color: priorityColors[priority],
      }
    },
  )

  const taskProjectRows: TaskPerformanceProjectRow[] = scopedProjects.map(
    (project) => {
      const list = scopedTasks.filter((t) => t.projectId === project.id)
      const done = list.filter((t) => t.status === 'Completed').length
      const inProg = list.filter((t) => t.status === 'In Progress').length
      const pend = list.filter((t) => t.status === 'Pending').length
      const over = list.filter((t) => isTaskOverdue(t, todayIso)).length
      return {
        project,
        total: list.length,
        completed: done,
        inProgress: inProg,
        pending: pend,
        overdue: over,
        completionPct:
          list.length > 0 ? Math.round((done / list.length) * 100) : 0,
      }
    },
  )

  // D. Inventory (strictly unit-safe)
  const inventorySummary = calculateInventoryKpiSummary(scopedMaterials)
  const inventoryCategoryDistribution = buildStockByCategory(scopedMaterials)
  const inventoryUsageByProject = buildUsageByProject(
    scopedMaterials,
    scopedProjects,
    scopedTransactions,
  )

  const inventoryRows: InventoryPeriodRow[] = scopedMaterials.map((material) => {
    const periodStats = computeMaterialStockMetrics(material, scopedTransactions)
    return {
      material,
      projectName: projectMap.get(material.projectId)?.name ?? material.projectId,
      periodReceived: periodStats.totalReceived,
      periodUsed: periodStats.totalUsed,
      periodTransactionCount: periodStats.transactionCount,
    }
  })

  // E. Site Progress
  const openOnlyCount = scopedIssues.filter((i) => i.status === 'Open').length
  const inProgIssueCount = scopedIssues.filter(
    (i) => i.status === 'In Progress',
  ).length
  const resolvedIssueCount = scopedIssues.filter(
    (i) => i.status === 'Resolved',
  ).length

  const sevColors: Record<'High' | 'Medium' | 'Low', string> = {
    High: '#EF4444',
    Medium: '#FECE0A',
    Low: '#215DE9',
  }
  const issueSeverityDistribution = (['High', 'Medium', 'Low'] as const).map(
    (severity) => {
      const count = scopedIssues.filter((i) => i.severity === severity).length
      return {
        severity,
        count,
        percentage:
          scopedIssues.length > 0 ? (count / scopedIssues.length) * 100 : 0,
        color: sevColors[severity],
      }
    },
  )

  const siteProjectProgressRows = scopedProjects.map((project) => {
    const pReports = scopedReports.filter((r) => r.projectId === project.id)
    const pOpenIssues = scopedIssues.filter(
      (i) => i.projectId === project.id && i.status !== 'Resolved',
    ).length
    return {
      project,
      baselineProgress: project.progress,
      latestReport: pReports[0] ?? null,
      reportsCount: pReports.length,
      openIssuesCount: pOpenIssues,
    }
  })

  const recentSiteActivities = scopedProjects
    .flatMap((project) =>
      project.activities.map((act) => ({
        ...act,
        projectId: project.id,
        projectName: project.name,
      })),
    )
    .sort((a, b) => {
      const timeA = Date.parse(a.timestamp.split('·')[0]?.trim() ?? '')
      const timeB = Date.parse(b.timestamp.split('·')[0]?.trim() ?? '')
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA)
    })
    .slice(0, 8)

  // F. Team Performance
  const activeMembers = teamMembers.filter((m) => !m.archived)
  const archivedMembersExcluded = teamMembers.length - activeMembers.length

  const scopedAssignments = projectAssignments.filter((assignment) =>
    scopedProjectIds.has(assignment.projectId),
  )

  const relevantMembers = activeMembers.filter((member) => {
    if (projectId === 'ALL' && statusFilter === 'All') return true
    const assignedHere = scopedAssignments.some((a) => a.memberId === member.id)
    const hasTaskHere = scopedTasks.some((t) => t.assigneeId === member.id)
    return assignedHere || hasTaskHere
  })

  const teamRows: TeamPerformanceRow[] = relevantMembers.map((member) => {
    const memberAssignments = scopedAssignments.filter(
      (a) => a.memberId === member.id,
    )
    const assignedProjectIds = Array.from(
      new Set(memberAssignments.map((a) => a.projectId)),
    )
    const assignedProjectNames = assignedProjectIds.map(
      (pid) => projectMap.get(pid)?.name ?? pid,
    )
    const stats = getMemberTaskStats(member.id, scopedTasks)
    const overdue = scopedTasks.filter(
      (t) => t.assigneeId === member.id && isTaskOverdue(t, todayIso),
    ).length

    return {
      member,
      assignedProjectsCount: assignedProjectIds.length,
      assignedProjectNames,
      totalTasks: stats.total,
      completedTasks: stats.completed,
      inProgressTasks: stats.inProgress,
      pendingTasks: stats.pending,
      overdueTasks: overdue,
      completionPct:
        stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
    }
  })

  const assignedMemberIds = new Set(
    scopedAssignments
      .filter((a) => activeMembers.some((m) => m.id === a.memberId))
      .map((a) => a.memberId),
  )

  return {
    scopedProjects,
    archivedProjectsExcluded,
    archivedMaterialsExcluded,
    archivedMembersExcluded,
    hasDateFilter,
    overview: {
      totalProjects: scopedProjects.length,
      overallBaselineCompletionPct,
      averageFieldReportedProgress,
      overallTaskCompletionPct,
      totalBudgetAllocated: financialSummary.totalAllocated,
      totalBudgetSpent: financialSummary.totalSpent,
      budgetUtilizationPct: financialSummary.utilizationPct,
      completedTasksCount,
      totalTasksCount: scopedTasks.length,
      overdueTasksCount,
      openSiteIssuesCount: openIssues.length,
      highSeverityOpenIssuesCount,
      documentsInScopeCount: scopedDocuments.length,
    },
    projectPerformanceRows,
    statusDistribution,
    milestoneOverview: {
      total: scopedMilestones.length,
      completed: msCompletedCount,
      inProgress: msInProgressCount,
      pending: msPendingCount,
      upcomingDeadlines,
    },
    financialSummary,
    projectBudgetRows,
    monthlyExpenseSeries,
    expenseCategoryDistribution,
    scopedExpensesCount: scopedExpenses.length,
    scopedTasks,
    taskSummary: {
      total: scopedTasks.length,
      completed: completedTasksCount,
      inProgress: inProgressTasksCount,
      pending: pendingTasksCount,
      overdue: overdueTasksCount,
      completionPct: overallTaskCompletionPct,
    },
    taskPriorityDistribution,
    taskProjectRows,
    inventorySummary,
    inventoryCategoryDistribution,
    inventoryUsageByProject,
    inventoryRows,
    scopedTransactionsCount: scopedTransactions.length,
    scopedReports,
    scopedIssues,
    siteIssuesSummary: {
      openCount: openOnlyCount,
      inProgressCount: inProgIssueCount,
      resolvedCount: resolvedIssueCount,
      totalCount: scopedIssues.length,
    },
    issueSeverityDistribution,
    siteProjectProgressRows,
    recentSiteActivities,
    teamSummary: {
      activeMembers: relevantMembers.length,
      availableMembers: relevantMembers.filter(
        (m) => m.availability === 'Available',
      ).length,
      busyMembers: relevantMembers.filter((m) => m.availability === 'Busy')
        .length,
      onLeaveMembers: relevantMembers.filter(
        (m) => m.availability === 'On Leave',
      ).length,
      assignedMembersCount: assignedMemberIds.size,
      totalAssignmentsCount: scopedAssignments.length,
      totalAllocatedTasks: teamRows.reduce((s, r) => s + r.totalTasks, 0),
      completedAllocatedTasks: teamRows.reduce(
        (s, r) => s + r.completedTasks,
        0,
      ),
    },
    teamRows,
  }
}

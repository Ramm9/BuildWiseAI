import { ArrowLeft, Layers } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { DashboardChartsRow } from '../components/dashboard/DashboardChartsRow'
import { DashboardKpiRow } from '../components/dashboard/DashboardKpiRow'
import { DashboardShell } from '../components/dashboard/DashboardShell'
import { getPageTitleForRoute } from '../components/dashboard/dashboardNav'
import { RecentProjectsTable } from '../components/dashboard/RecentProjectsTable'
import {
  calculatePortfolioBudgetSummary,
  calculateProjectBudgetMetrics,
} from '../components/budget/budgetMath'
import { getNextVersionNumber } from '../components/documents/documentUtils'
import {
  buildEnrichedMaterials,
  computeMaterialStockMetrics,
} from '../components/materials/inventoryMath'
import {
  formatDisplayDate,
  getAvatarColor,
  getInitials,
  getProjectDetailPath,
  formatInrCompact,
  normalizeProjectId,
  projectToRecentProject,
} from '../components/projects/projectStatusStyles'
import {
  formatCurrentEventTimestamp,
  getMilestoneTaskSummary,
  getTodayLocalIsoDate,
} from '../components/tasks/taskStatusStyles'
import {
  INITIAL_BUDGET_ADJUSTMENTS,
  INITIAL_EXPENSES,
} from '../mock/budgetData'
import {
  DASHBOARD_KPI_STATS,
  INITIAL_MESSAGES,
} from '../mock/dashboardData'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  INITIAL_APPEARANCE_PREFERENCES,
  INITIAL_CANONICAL_NOTIFICATIONS,
  INITIAL_COMPANY_SETTINGS,
  INITIAL_USER_PROFILE_SETTINGS,
} from '../mock/notificationsData'
import { INITIAL_CONVERSATIONS } from '../mock/aiAssistantData'
import { INITIAL_DOCUMENTS } from '../mock/documentsData'
import {
  INITIAL_MATERIALS,
  INITIAL_STOCK_TRANSACTIONS,
  INITIAL_SUPPLIERS,
} from '../mock/materialsData'
import { INITIAL_PROJECTS } from '../mock/projectsData'
import {
  INITIAL_SITE_ISSUES,
  INITIAL_SITE_REPORTS,
} from '../mock/siteProgressData'
import { INITIAL_MILESTONES, INITIAL_TASKS } from '../mock/tasksData'
import {
  INITIAL_PROJECT_ASSIGNMENTS,
  INITIAL_TEAM_ACTIVITIES,
  INITIAL_TEAM_MEMBERS,
} from '../mock/teamData'
import type {
  Conversation,
  SelectedProjectContext,
} from '../types/aiAssistant'
import type {
  BudgetAdjustment,
  BudgetAdjustmentFormValues,
  Expense,
  ExpenseFormValues,
  PaymentStatus,
} from '../types/budget'
import type {
  DashboardRoute,
  ProjectStatus,
} from '../types/dashboard'
import type {
  AppearancePreferences,
  CompanySettings,
  Notification,
  NotificationPreferences,
  NotificationType,
  SettingsSectionId,
  UserProfileSettings,
} from '../types/notifications'
import type {
  DocumentMetadataFormValues,
  DocumentVersion,
  NewDocumentVersionFormValues,
  ProjectDocument,
  UploadDocumentsBatchValues,
} from '../types/document'
import type {
  Material,
  MaterialFormValues,
  StockInFormValues,
  StockOutFormValues,
  StockTransaction,
} from '../types/material'
import type {
  Project,
  ProjectFormValues,
  ProjectMilestone,
} from '../types/project'
import type {
  SiteIssue,
  SiteIssueFormValues,
  SiteIssueStatus,
  SiteProgressReport,
  SiteProgressReportFormValues,
} from '../types/siteProgress'
import type {
  Milestone,
  MilestoneFormValues,
  MilestoneStatus,
  Task,
  TaskFormValues,
  TaskStatus,
} from '../types/task'
import type {
  ProjectAssignmentFormValues,
  ProjectTeamAssignment,
  TeamActivityRecord,
  TeamMember,
  TeamMemberFormValues,
  TeamRole,
} from '../types/team'
import { AiAssistantPage } from './AiAssistantPage'
import { BudgetPage } from './BudgetPage'
import { DocumentsPage } from './DocumentsPage'
import { MaterialsPage } from './MaterialsPage'
import { NotificationsPage } from './NotificationsPage'
import { ProjectDetailsPage } from './ProjectDetailsPage'
import { ProjectsPage } from './ProjectsPage'
import { ReportsPage } from './ReportsPage'
import { SettingsPage } from './SettingsPage'
import { SiteProgressPage } from './SiteProgressPage'
import { TasksPage } from './TasksPage'
import { TeamPage } from './TeamPage'

interface DashboardPageProps {
  activeRoute: DashboardRoute
  selectedProjectId?: string | null
  onNavigatePath: (path: string) => void
}

export function DashboardPage({
  activeRoute,
  selectedProjectId = null,
  onNavigatePath,
}: DashboardPageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [todayIso] = useState<string>(getTodayLocalIsoDate)
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS)
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES)
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES)
  const [budgetAdjustments, setBudgetAdjustments] = useState<
    BudgetAdjustment[]
  >(INITIAL_BUDGET_ADJUSTMENTS)
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS)
  const [stockTransactions, setStockTransactions] = useState<
    StockTransaction[]
  >(INITIAL_STOCK_TRANSACTIONS)
  const [teamMembers, setTeamMembers] =
    useState<TeamMember[]>(INITIAL_TEAM_MEMBERS)
  const [projectAssignments, setProjectAssignments] = useState<
    ProjectTeamAssignment[]
  >(INITIAL_PROJECT_ASSIGNMENTS)
  const [teamActivities, setTeamActivities] = useState<TeamActivityRecord[]>(
    INITIAL_TEAM_ACTIVITIES,
  )
  const [siteReports, setSiteReports] = useState<SiteProgressReport[]>(
    INITIAL_SITE_REPORTS,
  )
  const [siteIssues, setSiteIssues] = useState<SiteIssue[]>(INITIAL_SITE_ISSUES)
  const [documents, setDocuments] = useState<ProjectDocument[]>(INITIAL_DOCUMENTS)
  const [conversations, setConversations] = useState<Conversation[]>(() => [
    {
      id: '#CHAT-100',
      title: 'New Construction Chat',
      createdAt: todayIso,
      updatedAt: todayIso,
      updatedLabel: 'Today · Ready',
      selectedProjectId: 'ALL',
      selectedDocumentIds: INITIAL_DOCUMENTS.map((doc) => doc.id),
      messages: [],
      hasCustomTitle: false,
    },
    ...INITIAL_CONVERSATIONS,
  ])
  const [activeConversationId, setActiveConversationId] =
    useState<string>('#CHAT-100')
  const [notifications, setNotifications] = useState<Notification[]>(
    INITIAL_CANONICAL_NOTIFICATIONS,
  )
  const [notificationPreferences, setNotificationPreferences] =
    useState<NotificationPreferences>(DEFAULT_NOTIFICATION_PREFERENCES)
  const [userProfile, setUserProfile] = useState<UserProfileSettings>(
    INITIAL_USER_PROFILE_SETTINGS,
  )
  const [companySettings, setCompanySettings] = useState<CompanySettings>(
    INITIAL_COMPANY_SETTINGS,
  )
  const [appearancePreferences, setAppearancePreferences] =
    useState<AppearancePreferences>(INITIAL_APPEARANCE_PREFERENCES)
  const [settingsSection, setSettingsSection] =
    useState<SettingsSectionId>('profile')
  const nextProjectSeqRef = useRef(1051)
  const nextTaskSeqRef = useRef(217)
  const nextMilestoneSeqRef = useRef(1051)
  const nextExpenseSeqRef = useRef(330)
  const nextAdjustmentSeqRef = useRef(103)
  const nextMaterialSeqRef = useRef(415)
  const nextTransactionSeqRef = useRef(831)
  const nextActivitySeqRef = useRef(500)
  const nextTeamSeqRef = useRef(11)
  const nextAssignmentSeqRef = useRef(113)
  const nextTeamActivitySeqRef = useRef(5)
  const nextReportSeqRef = useRef(309)
  const nextIssueSeqRef = useRef(407)
  const nextObsSeqRef = useRef(500)
  const nextDocumentSeqRef = useRef(511)
  const nextDocVersionSeqRef = useRef(1)
  const nextChatSeqRef = useRef(104)
  const nextNotificationSeqRef = useRef(111)

  const emitNotification = useCallback(
    (payload: {
      title: string
      description: string
      type: NotificationType
      projectId: string | null
      targetRoute: DashboardRoute
      targetEntityId?: string
      eventKey: string
    }) => {
      if (!notificationPreferences.categories[payload.type]) {
        return
      }
      setNotifications((prev) => {
        if (prev.some((item) => item.eventKey === payload.eventKey)) {
          return prev
        }
        const seq = nextNotificationSeqRef.current
        nextNotificationSeqRef.current += 1
        const nextItem: Notification = {
          id: `#NTF-${seq}`,
          title: payload.title,
          description: payload.description,
          type: payload.type,
          projectId: payload.projectId,
          createdAt: todayIso,
          displayTime: formatCurrentEventTimestamp(),
          readStatus: 'unread',
          targetRoute: payload.targetRoute,
          targetEntityId: payload.targetEntityId,
          eventKey: payload.eventKey,
        }
        return [nextItem, ...prev]
      })
    },
    [notificationPreferences.categories, todayIso],
  )

  const enrichedMaterials = useMemo(
    () => buildEnrichedMaterials(materials, stockTransactions),
    [materials, stockTransactions],
  )

  const projectsWithSyncedMetrics = useMemo(() => {
    return projects.map((project) => {
      const projectTasks = tasks.filter((item) => item.projectId === project.id)
      const projectMilestones = milestones.filter(
        (item) => item.projectId === project.id,
      )
      const projectExpenses = expenses.filter(
        (item) => item.projectId === project.id,
      )
      const budgetMetrics = calculateProjectBudgetMetrics(
        project.estimatedBudget,
        projectExpenses,
      )
      const totalTasks = projectTasks.length
      const completedTasks = projectTasks.filter(
        (item) => item.status === 'Completed',
      ).length
      const syncedMilestones: ProjectMilestone[] = projectMilestones.map(
        (ms) => {
          const summary = getMilestoneTaskSummary(ms, projectTasks)
          return {
            id: ms.id,
            title: ms.name,
            targetDate: ms.targetDate,
            status: ms.status,
            completion: summary.completionPercentage,
            owner: ms.ownerName,
            linkedTaskCount: summary.total,
            completedTaskCount: summary.completed,
          }
        },
      )

      return {
        ...project,
        budgetSpent: budgetMetrics.spent,
        totalTasks,
        completedTasks,
        milestones: syncedMilestones,
      }
    })
  }, [projects, tasks, milestones, expenses])

  const dashboardKpiStats = useMemo(() => {
    const portfolio = calculatePortfolioBudgetSummary(
      projectsWithSyncedMetrics,
      expenses,
    )
    return DASHBOARD_KPI_STATS.map((stat) => {
      if (stat.id !== 'total-budget') return stat
      return {
        ...stat,
        value: formatInrCompact(portfolio.totalAllocated),
        delta: `${portfolio.utilizationPct.toFixed(0)}% spent`,
      }
    })
  }, [projectsWithSyncedMetrics, expenses])

  const recentProjects = useMemo(
    () =>
      projectsWithSyncedMetrics
        .filter((p) => !p.archived)
        .map(projectToRecentProject),
    [projectsWithSyncedMetrics],
  )

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null
    const targetId = normalizeProjectId(selectedProjectId)
    return (
      projectsWithSyncedMetrics.find(
        (item) => normalizeProjectId(item.id) === targetId,
      ) ?? null
    )
  }, [projectsWithSyncedMetrics, selectedProjectId])

  const handleOpenProjectDetails = useCallback(
    (projectId: string) => {
      onNavigatePath(getProjectDetailPath(projectId))
    },
    [onNavigatePath],
  )

  const handleCreateProject = useCallback((values: ProjectFormValues): Project => {
    const seq = nextProjectSeqRef.current
    nextProjectSeqRef.current += 1

    const estimatedBudget = Number(values.estimatedBudget)
    const initialProgress =
      values.status === 'Completed'
        ? 100
        : values.status === 'Planning'
          ? 10
          : 25
    const totalTasks = 24
    const completedTasks =
      values.status === 'Completed'
        ? totalTasks
        : values.status === 'Planning'
          ? 2
          : 6
    const budgetSpent = Math.round(
      estimatedBudget * (initialProgress / 100) * 0.9,
    )

    const newProject: Project = {
      id: `#PRJ-${seq}`,
      name: values.name,
      description: values.description,
      location: values.location,
      manager: values.manager,
      managerInitials: getInitials(values.manager),
      managerColor: getAvatarColor(values.manager),
      clientName: values.clientName,
      projectType: values.projectType,
      startDate: values.startDate,
      expectedCompletionDate: values.expectedCompletionDate,
      estimatedBudget,
      budgetSpent,
      progress: initialProgress,
      status: values.status,
      totalTasks,
      completedTasks,
      archived: false,
      milestones: [
        {
          id: `ms-${seq}-1`,
          title: 'Site Mobilization & Baseline Survey',
          targetDate: values.startDate,
          status: initialProgress > 15 ? 'Completed' : 'In Progress',
          completion: initialProgress > 15 ? 100 : 40,
          owner: values.manager,
        },
        {
          id: `ms-${seq}-2`,
          title: 'Primary Structural Execution Stage',
          targetDate: values.expectedCompletionDate,
          status: initialProgress === 100 ? 'Completed' : 'Upcoming',
          completion: initialProgress === 100 ? 100 : 0,
          owner: values.manager,
        },
      ],
      activities: [
        {
          id: `act-${seq}-1`,
          type: 'project_created',
          title: 'Project created in BuildWise AI',
          description: `${values.name} initialized for ${values.clientName} at ${values.location}.`,
          timestamp: formatDisplayDate(values.startDate),
          actor: values.manager,
          actorInitials: getInitials(values.manager),
        },
      ],
    }

    const starterMilestones: Milestone[] = [
      {
        id: `ms-${seq}-1`,
        name: 'Site Mobilization & Baseline Survey',
        description: `Establish boundary hoarding, utilities clearance, and survey benchmarks for ${values.name}.`,
        projectId: `#PRJ-${seq}`,
        targetDate: values.startDate,
        status: initialProgress > 15 ? 'Completed' : 'In Progress',
        ownerName: values.manager,
      },
      {
        id: `ms-${seq}-2`,
        name: 'Primary Structural Execution Stage',
        description: `Complete core structural packages and quality milestones ahead of handover.`,
        projectId: `#PRJ-${seq}`,
        targetDate: values.expectedCompletionDate,
        status: initialProgress === 100 ? 'Completed' : 'Pending',
        ownerName: values.manager,
      },
    ]

    setProjects((prev) => [newProject, ...prev])
    setMilestones((prev) => [...starterMilestones, ...prev])
    emitNotification({
      title: `New Project · ${values.name}`,
      description: `Initialized ${values.name} (${newProject.id}) managed by ${values.manager}.`,
      type: 'Project Updates',
      projectId: newProject.id,
      targetRoute: '/app/projects',
      targetEntityId: newProject.id,
      eventKey: `project-created-${newProject.id}`,
    })
    return newProject
  }, [emitNotification])

  const handleEditProject = useCallback(
    (projectId: string, values: ProjectFormValues) => {
      const estimatedBudget = Number(values.estimatedBudget)
      setProjects((prev) =>
        prev.map((item) => {
          if (item.id !== projectId) return item
          const nextProgress =
            values.status === 'Completed' ? 100 : item.progress
          const nextCompletedTasks =
            values.status === 'Completed' ? item.totalTasks : item.completedTasks
          return {
            ...item,
            name: values.name,
            description: values.description,
            location: values.location,
            manager: values.manager,
            managerInitials: getInitials(values.manager),
            managerColor: getAvatarColor(values.manager),
            clientName: values.clientName,
            projectType: values.projectType,
            startDate: values.startDate,
            expectedCompletionDate: values.expectedCompletionDate,
            estimatedBudget,
            status: values.status,
            progress: nextProgress,
            completedTasks: nextCompletedTasks,
          }
        }),
      )
    },
    [],
  )

  const handleToggleArchiveProject = useCallback((projectId: string) => {
    setProjects((prev) =>
      prev.map((item) =>
        item.id === projectId ? { ...item, archived: !item.archived } : item,
      ),
    )
  }, [])

  const handleDeleteProject = useCallback((projectId: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== projectId))
    setTasks((prev) => prev.filter((item) => item.projectId !== projectId))
    setMilestones((prev) => prev.filter((item) => item.projectId !== projectId))
    setExpenses((prev) => prev.filter((item) => item.projectId !== projectId))
    setBudgetAdjustments((prev) =>
      prev.filter((item) => item.projectId !== projectId),
    )
    setMaterials((prev) => prev.filter((item) => item.projectId !== projectId))
    setStockTransactions((prev) =>
      prev.filter((item) => item.projectId !== projectId),
    )
    setProjectAssignments((prev) =>
      prev.filter((item) => item.projectId !== projectId),
    )
    setSiteReports((prev) =>
      prev.filter((item) => item.projectId !== projectId),
    )
    setSiteIssues((prev) =>
      prev.filter((item) => item.projectId !== projectId),
    )
    setDocuments((prev) => {
      for (const doc of prev) {
        if (doc.projectId !== projectId) continue
        for (const ver of doc.versions) {
          if (ver.isTemporarySessionFile && ver.objectUrl) {
            URL.revokeObjectURL(ver.objectUrl)
          }
        }
      }
      return prev.filter((item) => item.projectId !== projectId)
    })
  }, [])

  const handleCreateMaterial = useCallback(
    (values: MaterialFormValues): Material => {
      const seq = nextMaterialSeqRef.current
      nextMaterialSeqRef.current += 1
      const newMaterial: Material = {
        id: `#MAT-${seq}`,
        name: values.name,
        description: values.description,
        category: values.category,
        projectId: values.projectId,
        unit: values.unit,
        reorderLevel: Number(values.reorderLevel),
        supplierId: values.supplierId,
        storageLocation: values.storageLocation,
        archived: false,
      }
      setMaterials((prev) => [newMaterial, ...prev])
      return newMaterial
    },
    [],
  )

  const handleEditMaterial = useCallback(
    (materialId: string, values: MaterialFormValues) => {
      setMaterials((prev) =>
        prev.map((item) =>
          item.id === materialId
            ? {
                ...item,
                name: values.name,
                description: values.description,
                category: values.category,
                projectId: values.projectId,
                unit: values.unit,
                reorderLevel: Number(values.reorderLevel),
                supplierId: values.supplierId,
                storageLocation: values.storageLocation,
              }
            : item,
        ),
      )
    },
    [],
  )

  const handleToggleArchiveMaterial = useCallback((materialId: string) => {
    setMaterials((prev) =>
      prev.map((item) =>
        item.id === materialId ? { ...item, archived: !item.archived } : item,
      ),
    )
  }, [])

  const handleDeleteMaterial = useCallback(
    (materialId: string): boolean => {
      const hasHistory = stockTransactions.some(
        (trx) => trx.materialId === materialId,
      )
      if (hasHistory) {
        return false
      }
      setMaterials((prev) => prev.filter((item) => item.id !== materialId))
      return true
    },
    [stockTransactions],
  )

  const handleRecordStockIn = useCallback(
    (values: StockInFormValues): StockTransaction | null => {
      const material = materials.find((item) => item.id === values.materialId)
      const quantity = Number(values.quantity)
      if (
        !material ||
        material.projectId !== values.projectId ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        return null
      }

      const seq = nextTransactionSeqRef.current
      nextTransactionSeqRef.current += 1
      const project = projects.find((item) => item.id === values.projectId)

      const trx: StockTransaction = {
        id: `#TRX-${seq}`,
        type: 'stock_in',
        materialId: material.id,
        materialName: material.name,
        unit: material.unit,
        projectId: values.projectId,
        quantity,
        transactionDate: values.deliveryDate,
        supplierId: values.supplierId,
        unitPrice: Number(values.unitPrice),
        referenceNumber: values.referenceNumber,
        notes: values.notes,
        recordedBy: project?.manager ?? 'Site Storekeeper',
      }
      setStockTransactions((prev) => [trx, ...prev])
      return trx
    },
    [materials, projects],
  )

  const handleRecordStockOut = useCallback(
    (values: StockOutFormValues): StockTransaction | null => {
      const material = materials.find((item) => item.id === values.materialId)
      const quantity = Number(values.quantity)
      if (!material || material.projectId !== values.projectId) {
        return null
      }
      const currentMetrics = computeMaterialStockMetrics(
        material,
        stockTransactions,
      )
      if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        quantity > currentMetrics.availableQuantity
      ) {
        return null
      }

      const seq = nextTransactionSeqRef.current
      nextTransactionSeqRef.current += 1
      const project = projects.find((item) => item.id === values.projectId)
      const relatedTask = values.relatedTaskId
        ? tasks.find((item) => item.id === values.relatedTaskId)
        : undefined

      const trx: StockTransaction = {
        id: `#TRX-${seq}`,
        type: 'stock_out',
        materialId: material.id,
        materialName: material.name,
        unit: material.unit,
        projectId: values.projectId,
        quantity,
        transactionDate: values.usageDate,
        relatedTaskId: values.relatedTaskId || undefined,
        notes: values.notes,
        recordedBy:
          relatedTask?.assigneeName ?? project?.manager ?? 'Site Engineer',
      }
      setStockTransactions((prev) => [trx, ...prev])
      const remainingAfter = currentMetrics.availableQuantity - quantity
      if (remainingAfter <= material.reorderLevel) {
        emitNotification({
          title:
            remainingAfter <= 0
              ? `Out of Stock · ${material.name}`
              : `Low Stock · ${material.name}`,
          description: `${remainingAfter.toFixed(1)} ${material.unit} remaining against reorder level ${material.reorderLevel} ${material.unit}.`,
          type: 'Low-Stock Alerts',
          projectId: values.projectId,
          targetRoute: '/app/materials',
          targetEntityId: material.id,
          eventKey: `low-stock-${material.id}-${trx.id}`,
        })
      }
      return trx
    },
    [materials, stockTransactions, projects, tasks, emitNotification],
  )

  const handleCreateExpense = useCallback(
    (values: ExpenseFormValues): Expense => {
      const seq = nextExpenseSeqRef.current
      nextExpenseSeqRef.current += 1
      const newExpense: Expense = {
        id: `#EXP-${seq}`,
        title: values.title,
        projectId: values.projectId,
        description: values.description,
        category: values.category,
        vendorName: values.vendorName,
        amount: Number(values.amount),
        expenseDate: values.expenseDate,
        dueDate: values.dueDate,
        paymentStatus: values.paymentStatus,
        paymentMethod: values.paymentMethod,
        referenceNumber: values.referenceNumber,
      }
      setExpenses((prev) => [newExpense, ...prev])
      const project = projects.find((item) => item.id === values.projectId)
      if (project) {
        const nextSpent =
          expenses
            .filter((item) => item.projectId === values.projectId)
            .reduce((sum, item) => sum + item.amount, 0) + newExpense.amount
        const utilPct =
          project.estimatedBudget > 0
            ? (nextSpent / project.estimatedBudget) * 100
            : 0
        if (newExpense.paymentStatus === 'Overdue' || utilPct >= 85) {
          emitNotification({
            title:
              newExpense.paymentStatus === 'Overdue'
                ? `Overdue Expense · ${newExpense.title}`
                : `Budget Alert · ${project.name} (${utilPct.toFixed(0)}%)`,
            description: `Recorded ${newExpense.title} (${formatInrCompact(newExpense.amount)}) under ${project.name}.`,
            type: 'Budget Alerts',
            projectId: project.id,
            targetRoute: '/app/budget',
            targetEntityId: newExpense.id,
            eventKey: `budget-alert-${newExpense.id}`,
          })
        }
      }
      return newExpense
    },
    [projects, expenses, emitNotification],
  )

  const handleEditExpense = useCallback(
    (expenseId: string, values: ExpenseFormValues) => {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === expenseId
            ? {
                ...item,
                title: values.title,
                projectId: values.projectId,
                description: values.description,
                category: values.category,
                vendorName: values.vendorName,
                amount: Number(values.amount),
                expenseDate: values.expenseDate,
                dueDate: values.dueDate,
                paymentStatus: values.paymentStatus,
                paymentMethod: values.paymentMethod,
                referenceNumber: values.referenceNumber,
              }
            : item,
        ),
      )
    },
    [],
  )

  const handleUpdatePaymentStatus = useCallback(
    (expenseId: string, paymentStatus: PaymentStatus) => {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === expenseId ? { ...item, paymentStatus } : item,
        ),
      )
    },
    [],
  )

  const handleDeleteExpense = useCallback((expenseId: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== expenseId))
  }, [])

  const handleAdjustProjectBudget = useCallback(
    (values: BudgetAdjustmentFormValues): BudgetAdjustment | null => {
      const target = projects.find((item) => item.id === values.projectId)
      const revisedBudget = Number(values.revisedBudget)
      if (!target || !Number.isFinite(revisedBudget) || revisedBudget <= 0) {
        return null
      }

      const seq = nextAdjustmentSeqRef.current
      nextAdjustmentSeqRef.current += 1

      const adjustment: BudgetAdjustment = {
        id: `#ADJ-${seq}`,
        projectId: target.id,
        projectName: target.name,
        previousBudget: target.estimatedBudget,
        revisedBudget,
        delta: revisedBudget - target.estimatedBudget,
        reason: values.reason,
        adjustedAt: formatCurrentEventTimestamp(),
        adjustedBy: target.manager,
      }

      setProjects((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? { ...item, estimatedBudget: revisedBudget }
            : item,
        ),
      )
      setBudgetAdjustments((prev) => [adjustment, ...prev])
      return adjustment
    },
    [projects],
  )

  const handleCreateTask = useCallback(
    (values: TaskFormValues): Task => {
      const seq = nextTaskSeqRef.current
      nextTaskSeqRef.current += 1
      const actSeq = nextActivitySeqRef.current
      nextActivitySeqRef.current += 1

      const member =
        teamMembers.find((item) => item.id === values.assigneeId) ??
        teamMembers[0]
      const timestamp = formatCurrentEventTimestamp()

      const newTask: Task = {
        id: `#TSK-${seq}`,
        title: values.title,
        description: values.description,
        projectId: values.projectId,
        assigneeId: member.id,
        assigneeName: member.name,
        assigneeRole: member.role,
        assigneeInitials: member.initials,
        assigneeColor: member.avatarColor,
        priority: values.priority,
        startDate: values.startDate,
        dueDate: values.dueDate,
        status: values.status,
        milestoneId: values.milestoneId || null,
        activities: [
          {
            id: `ta-${actSeq}`,
            type: 'created',
            title: 'Task created',
            description: `Assigned to ${member.name} (${values.priority} priority).`,
            timestamp,
            actor: member.name,
            actorInitials: member.initials,
          },
        ],
      }

      setTasks((prev) => [newTask, ...prev])
      emitNotification({
        title: `Task Assigned · ${values.title}`,
        description: `Assigned to ${member.name} (${values.priority} priority · due ${formatDisplayDate(values.dueDate)}).`,
        type: 'Task Assignments',
        projectId: values.projectId,
        targetRoute: '/app/tasks',
        targetEntityId: newTask.id,
        eventKey: `task-assigned-${newTask.id}`,
      })
      return newTask
    },
    [teamMembers, emitNotification],
  )

  const handleEditTask = useCallback(
    (taskId: string, values: TaskFormValues) => {
      const actSeq = nextActivitySeqRef.current
      nextActivitySeqRef.current += 1
      const member =
        teamMembers.find((item) => item.id === values.assigneeId) ??
        teamMembers[0]
      const timestamp = formatCurrentEventTimestamp()

      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== taskId) return item
          const nextMilestoneId = values.milestoneId || null
          const milestoneChanged = item.milestoneId !== nextMilestoneId
          const statusChanged = item.status !== values.status
          const descriptionParts = ['Task details updated']
          if (statusChanged) {
            descriptionParts.push(`status set to ${values.status}`)
          }
          if (milestoneChanged) {
            descriptionParts.push(
              nextMilestoneId
                ? 'milestone linkage updated'
                : 'milestone link removed',
            )
          }

          return {
            ...item,
            title: values.title,
            description: values.description,
            projectId: values.projectId,
            assigneeId: member.id,
            assigneeName: member.name,
            assigneeRole: member.role,
            assigneeInitials: member.initials,
            assigneeColor: member.avatarColor,
            priority: values.priority,
            startDate: values.startDate,
            dueDate: values.dueDate,
            status: values.status,
            milestoneId: nextMilestoneId,
            activities: [
              {
                id: `ta-${actSeq}`,
                type: milestoneChanged
                  ? 'milestone_linked'
                  : statusChanged
                    ? 'status_changed'
                    : 'updated',
                title: 'Task updated',
                description: `${descriptionParts.join(', ')}.`,
                timestamp,
                actor: member.name,
                actorInitials: member.initials,
              },
              ...item.activities,
            ],
          }
        }),
      )
    },
    [teamMembers],
  )

  const handleUpdateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const actSeq = nextActivitySeqRef.current
      nextActivitySeqRef.current += 1
      const timestamp = formatCurrentEventTimestamp()

      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== taskId || item.status === status) return item
          return {
            ...item,
            status,
            activities: [
              {
                id: `ta-${actSeq}`,
                type: 'status_changed',
                title: `Status updated to ${status}`,
                description: `Transitioned from ${item.status} to ${status}.`,
                timestamp,
                actor: item.assigneeName,
                actorInitials: item.assigneeInitials,
              },
              ...item.activities,
            ],
          }
        }),
      )
    },
    [],
  )

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== taskId))
    setSiteReports((prev) =>
      prev.map((report) =>
        report.relatedTaskIds.includes(taskId)
          ? {
              ...report,
              relatedTaskIds: report.relatedTaskIds.filter(
                (id) => id !== taskId,
              ),
            }
          : report,
      ),
    )
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.relatedTaskId === taskId ? { ...doc, relatedTaskId: null } : doc,
      ),
    )
  }, [])

  const handleCreateMilestone = useCallback(
    (values: MilestoneFormValues): Milestone => {
      const seq = nextMilestoneSeqRef.current
      nextMilestoneSeqRef.current += 1

      const newMilestone: Milestone = {
        id: `ms-${seq}`,
        name: values.name,
        description: values.description,
        projectId: values.projectId,
        targetDate: values.targetDate,
        status: values.status,
        ownerName: values.ownerName,
      }

      setMilestones((prev) => [newMilestone, ...prev])
      return newMilestone
    },
    [],
  )

  const handleEditMilestone = useCallback(
    (milestoneId: string, values: MilestoneFormValues) => {
      setMilestones((prev) =>
        prev.map((item) => {
          if (item.id !== milestoneId) return item
          return {
            ...item,
            name: values.name,
            description: values.description,
            projectId: values.projectId,
            targetDate: values.targetDate,
            status: values.status,
            ownerName: values.ownerName,
          }
        }),
      )
    },
    [],
  )

  const handleUpdateMilestoneStatus = useCallback(
    (milestoneId: string, status: MilestoneStatus) => {
      setMilestones((prev) =>
        prev.map((item) =>
          item.id === milestoneId ? { ...item, status } : item,
        ),
      )
    },
    [],
  )

  const handleDeleteMilestone = useCallback((milestoneId: string) => {
    setMilestones((prev) => prev.filter((item) => item.id !== milestoneId))
    setTasks((prev) =>
      prev.map((item) =>
        item.milestoneId === milestoneId ? { ...item, milestoneId: null } : item,
      ),
    )
  }, [])

  const handleCreateTeamMember = useCallback(
    (values: TeamMemberFormValues): TeamMember => {
      const seq = nextTeamSeqRef.current
      nextTeamSeqRef.current += 1
      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1

      const newMember: TeamMember = {
        id: `tm-${seq}`,
        employeeId: values.employeeId,
        name: values.name,
        role: values.role,
        department: values.department,
        email: values.email,
        phone: values.phone,
        joiningDate: values.joiningDate,
        availability: values.availability,
        initials: getInitials(values.name),
        avatarColor: getAvatarColor(values.name),
        profileImageUrl: values.profileImageUrl || undefined,
        description: values.description,
        archived: false,
      }

      setTeamMembers((prev) => [newMember, ...prev])
      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId: newMember.id,
          type: 'member_added',
          title: 'Team profile created',
          description: `Added as ${values.role} in ${values.department} (${values.employeeId}).`,
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
      return newMember
    },
    [],
  )

  const handleEditTeamMember = useCallback(
    (memberId: string, values: TeamMemberFormValues) => {
      const existing = teamMembers.find((item) => item.id === memberId)
      if (!existing) return

      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1
      const nextInitials = getInitials(values.name)
      const previousName = existing.name

      setTeamMembers((prev) =>
        prev.map((item) =>
          item.id === memberId
            ? {
                ...item,
                name: values.name,
                employeeId: values.employeeId,
                role: values.role,
                department: values.department,
                email: values.email,
                phone: values.phone,
                joiningDate: values.joiningDate,
                availability: values.availability,
                initials: nextInitials,
                profileImageUrl: values.profileImageUrl || undefined,
                description: values.description,
              }
            : item,
        ),
      )

      setTasks((prev) =>
        prev.map((task) =>
          task.assigneeId === memberId
            ? {
                ...task,
                assigneeName: values.name,
                assigneeRole: values.role,
                assigneeInitials: nextInitials,
              }
            : task,
        ),
      )

      if (previousName !== values.name) {
        setMilestones((prev) =>
          prev.map((ms) =>
            ms.ownerName === previousName
              ? { ...ms, ownerName: values.name }
              : ms,
          ),
        )
        setProjects((prev) =>
          prev.map((proj) =>
            proj.manager === previousName
              ? {
                  ...proj,
                  manager: values.name,
                  managerInitials: nextInitials,
                }
              : proj,
          ),
        )
      }

      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId,
          type: 'member_updated',
          title: 'Profile details updated',
          description: `Updated to ${values.role} · ${values.department} (${values.availability}).`,
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
    },
    [teamMembers],
  )

  const handleToggleArchiveTeamMember = useCallback(
    (memberId: string) => {
      const target = teamMembers.find((item) => item.id === memberId)
      if (!target) return

      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1
      const nextArchived = !target.archived

      setTeamMembers((prev) =>
        prev.map((item) =>
          item.id === memberId ? { ...item, archived: nextArchived } : item,
        ),
      )

      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId,
          type: nextArchived ? 'member_archived' : 'member_restored',
          title: nextArchived
            ? 'Member deactivated / archived'
            : 'Member reactivated',
          description: nextArchived
            ? 'Hidden from new assignments while preserving task history.'
            : 'Restored to active workforce roster.',
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
    },
    [teamMembers],
  )

  const handleDeleteTeamMember = useCallback(
    (memberId: string): boolean => {
      const hasTaskReferences = tasks.some(
        (task) => task.assigneeId === memberId,
      )
      const hasAssignmentReferences = projectAssignments.some(
        (assignment) => assignment.memberId === memberId,
      )
      if (hasTaskReferences || hasAssignmentReferences) {
        return false
      }

      setTeamMembers((prev) => prev.filter((item) => item.id !== memberId))
      setTeamActivities((prev) =>
        prev.filter((item) => item.memberId !== memberId),
      )
      return true
    },
    [tasks, projectAssignments],
  )

  const handleAssignMemberToProject = useCallback(
    (projectId: string, values: ProjectAssignmentFormValues) => {
      const alreadyAssigned = projectAssignments.some(
        (item) =>
          item.projectId === projectId && item.memberId === values.memberId,
      )
      if (alreadyAssigned) return

      const seq = nextAssignmentSeqRef.current
      nextAssignmentSeqRef.current += 1
      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1

      const project = projects.find((item) => item.id === projectId)
      const newAssignment: ProjectTeamAssignment = {
        id: `pta-${seq}`,
        projectId,
        memberId: values.memberId,
        projectRole: values.projectRole,
        assignedDate: todayIso,
        notes: values.notes || undefined,
      }

      setProjectAssignments((prev) => [newAssignment, ...prev])
      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId: values.memberId,
          projectId,
          type: 'assignment_added',
          title: `Assigned to ${project?.name ?? projectId}`,
          description: `Added as ${values.projectRole}.${values.notes ? ` ${values.notes}` : ''}`,
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
      const member = teamMembers.find((item) => item.id === values.memberId)
      emitNotification({
        title: `Team Assignment · ${member?.name ?? values.memberId}`,
        description: `Assigned to ${project?.name ?? projectId} as ${values.projectRole}.`,
        type: 'Team Assignments',
        projectId,
        targetRoute: '/app/team',
        targetEntityId: projectId,
        eventKey: `team-assign-${projectId}-${values.memberId}-${seq}`,
      })
    },
    [projectAssignments, projects, todayIso, teamMembers, emitNotification],
  )

  const handleUpdateProjectAssignmentRole = useCallback(
    (assignmentId: string, projectRole: TeamRole) => {
      const existing = projectAssignments.find((item) => item.id === assignmentId)
      if (!existing || existing.projectRole === projectRole) return

      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1
      const project = projects.find((item) => item.id === existing.projectId)

      setProjectAssignments((prev) =>
        prev.map((item) =>
          item.id === assignmentId ? { ...item, projectRole } : item,
        ),
      )

      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId: existing.memberId,
          projectId: existing.projectId,
          type: 'assignment_updated',
          title: `Project role updated · ${project?.name ?? existing.projectId}`,
          description: `Changed role from ${existing.projectRole} to ${projectRole}.`,
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
    },
    [projectAssignments, projects],
  )

  const handleRemoveProjectAssignment = useCallback(
    (assignmentId: string) => {
      const existing = projectAssignments.find((item) => item.id === assignmentId)
      if (!existing) return

      const actSeq = nextTeamActivitySeqRef.current
      nextTeamActivitySeqRef.current += 1
      const project = projects.find((item) => item.id === existing.projectId)

      setProjectAssignments((prev) =>
        prev.filter((item) => item.id !== assignmentId),
      )

      setTeamActivities((prev) => [
        {
          id: `tact-${actSeq}`,
          memberId: existing.memberId,
          projectId: existing.projectId,
          type: 'assignment_removed',
          title: `Removed from ${project?.name ?? existing.projectId}`,
          description: `Ended ${existing.projectRole} project assignment.`,
          timestamp: formatCurrentEventTimestamp(),
        },
        ...prev,
      ])
    },
    [projectAssignments, projects],
  )

  const handleCreateSiteReport = useCallback(
    (values: SiteProgressReportFormValues): SiteProgressReport => {
      const seq = nextReportSeqRef.current
      nextReportSeqRef.current += 1
      const actSeq = nextActivitySeqRef.current
      nextActivitySeqRef.current += 1
      const obsSeq = nextObsSeqRef.current
      nextObsSeqRef.current += 1

      const author = teamMembers.find((item) => item.id === values.preparedById)
      const timestamp = formatCurrentEventTimestamp()
      const progressValue = Math.min(
        100,
        Math.max(0, Math.round(Number(values.reportedProgress))),
      )

      const newReport: SiteProgressReport = {
        id: `#SRP-${seq}`,
        projectId: values.projectId,
        reportDate: values.reportDate,
        preparedById: values.preparedById,
        workCompleted: values.workCompleted,
        workPlannedNextDay: values.workPlannedNextDay,
        issuesOrDelays: values.issuesOrDelays,
        observationsSummary: values.observationsSummary,
        observations: values.observationsSummary
          ? [
              {
                id: `obs-${obsSeq}`,
                summary: values.observationsSummary,
                category: 'Inspection',
                recordedBy: author?.name ?? 'Site Engineer',
                recordedAt: timestamp,
              },
            ]
          : [],
        reportedProgress: progressValue,
        relatedTaskIds: values.relatedTaskIds,
        photos: values.photos,
      }

      setSiteReports((prev) => [newReport, ...prev])
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === values.projectId
            ? {
                ...proj,
                activities: [
                  {
                    id: `act-${actSeq}`,
                    type: 'site_update',
                    title: `Daily report ${newReport.id} submitted (${progressValue}% field reported)`,
                    description: values.workCompleted,
                    timestamp,
                    actor: author?.name ?? 'Site Engineer',
                    actorInitials: author?.initials ?? 'BW',
                  },
                  ...proj.activities,
                ],
              }
            : proj,
        ),
      )
      emitNotification({
        title: `Site Report Logged · ${newReport.id} (${progressValue}%)`,
        description: values.workCompleted,
        type: 'Site Progress Updates',
        projectId: values.projectId,
        targetRoute: '/app/site-progress',
        targetEntityId: newReport.id,
        eventKey: `site-report-${newReport.id}`,
      })

      return newReport
    },
    [teamMembers, emitNotification],
  )

  const handleEditSiteReport = useCallback(
    (reportId: string, values: SiteProgressReportFormValues) => {
      const progressValue = Math.min(
        100,
        Math.max(0, Math.round(Number(values.reportedProgress))),
      )
      setSiteReports((prev) =>
        prev.map((item) =>
          item.id === reportId
            ? {
                ...item,
                projectId: values.projectId,
                reportDate: values.reportDate,
                preparedById: values.preparedById,
                workCompleted: values.workCompleted,
                workPlannedNextDay: values.workPlannedNextDay,
                issuesOrDelays: values.issuesOrDelays,
                observationsSummary: values.observationsSummary,
                reportedProgress: progressValue,
                relatedTaskIds: values.relatedTaskIds,
                photos: values.photos,
              }
            : item,
        ),
      )
    },
    [],
  )

  const handleDeleteSiteReport = useCallback((reportId: string) => {
    setSiteReports((prev) => prev.filter((item) => item.id !== reportId))
  }, [])

  const handleCreateSiteIssue = useCallback(
    (values: SiteIssueFormValues): SiteIssue => {
      const seq = nextIssueSeqRef.current
      nextIssueSeqRef.current += 1
      const newIssue: SiteIssue = {
        id: `#ISS-${seq}`,
        title: values.title,
        projectId: values.projectId,
        description: values.description,
        reportedDate: values.reportedDate,
        reportedById: values.reportedById,
        severity: values.severity,
        status: values.status,
        assignedMemberId: values.assignedMemberId || null,
        resolutionNotes: values.resolutionNotes,
      }
      setSiteIssues((prev) => [newIssue, ...prev])
      emitNotification({
        title: `${values.severity} Site Issue · ${values.title}`,
        description: values.description,
        type: 'Site Issues',
        projectId: values.projectId,
        targetRoute: '/app/site-progress',
        targetEntityId: newIssue.id,
        eventKey: `site-issue-${newIssue.id}`,
      })
      return newIssue
    },
    [emitNotification],
  )

  const handleEditSiteIssue = useCallback(
    (issueId: string, values: SiteIssueFormValues) => {
      setSiteIssues((prev) =>
        prev.map((item) =>
          item.id === issueId
            ? {
                ...item,
                title: values.title,
                projectId: values.projectId,
                description: values.description,
                reportedDate: values.reportedDate,
                reportedById: values.reportedById,
                severity: values.severity,
                status: values.status,
                assignedMemberId: values.assignedMemberId || null,
                resolutionNotes: values.resolutionNotes,
              }
            : item,
        ),
      )
    },
    [],
  )

  const handleUpdateSiteIssueStatus = useCallback(
    (issueId: string, status: SiteIssueStatus) => {
      setSiteIssues((prev) =>
        prev.map((item) => (item.id === issueId ? { ...item, status } : item)),
      )
    },
    [],
  )

  const handleDeleteSiteIssue = useCallback((issueId: string) => {
    setSiteIssues((prev) => prev.filter((item) => item.id !== issueId))
  }, [])

  const handleUploadDocuments = useCallback(
    (values: UploadDocumentsBatchValues): ProjectDocument[] => {
      const createdDocs: ProjectDocument[] = values.files.map((staged) => {
        const docSeq = nextDocumentSeqRef.current
        nextDocumentSeqRef.current += 1
        const verSeq = nextDocVersionSeqRef.current
        nextDocVersionSeqRef.current += 1

        const version: DocumentVersion = {
          id: `ver-local-${verSeq}`,
          versionNumber: '1.0',
          fileName: staged.file.name,
          fileType: staged.fileType,
          mimeType: staged.mimeType,
          fileSizeBytes: staged.fileSizeBytes,
          uploadDate: todayIso,
          uploadedById: values.uploadedById,
          versionNotes: 'Initial upload.',
          objectUrl: staged.objectUrl,
          isTemporarySessionFile: true,
          isCurrent: true,
          storageKey: `pending-upload/${docSeq}/${staged.file.name}`,
        }

        return {
          id: `#DOC-${docSeq}`,
          name: staged.documentName,
          projectId: values.projectId,
          category: values.category,
          description: values.description,
          documentDate: values.documentDate,
          tags: values.tags,
          relatedTaskId: values.relatedTaskId || null,
          currentVersion: '1.0',
          ragProcessingStatus: 'Ready for Ingestion',
          versions: [version],
        }
      })

      setDocuments((prev) => [...createdDocs, ...prev])
      if (createdDocs.length > 0) {
        emitNotification({
          title:
            createdDocs.length === 1
              ? `Document Uploaded · ${createdDocs[0].name}`
              : `${createdDocs.length} Documents Uploaded`,
          description: `Prepared under ${values.category} for ${values.projectId}.`,
          type: 'Document Updates',
          projectId: values.projectId,
          targetRoute: '/app/documents',
          targetEntityId: createdDocs[0].id,
          eventKey: `doc-upload-${createdDocs[0].id}`,
        })
      }
      return createdDocs
    },
    [todayIso, emitNotification],
  )

  const handleEditDocumentMetadata = useCallback(
    (documentId: string, values: DocumentMetadataFormValues) => {
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === documentId
            ? {
                ...doc,
                name: values.name,
                projectId: values.projectId,
                category: values.category,
                description: values.description,
                documentDate: values.documentDate,
                tags: values.tags,
                relatedTaskId: values.relatedTaskId || null,
              }
            : doc,
        ),
      )
    },
    [],
  )

  const handleUploadNewDocumentVersion = useCallback(
    (documentId: string, values: NewDocumentVersionFormValues) => {
      const verSeq = nextDocVersionSeqRef.current
      nextDocVersionSeqRef.current += 1

      setDocuments((prev) =>
        prev.map((doc) => {
          if (doc.id !== documentId) return doc
          const nextVersionNumber = getNextVersionNumber(doc.currentVersion)
          const nextVersion: DocumentVersion = {
            id: `ver-local-${verSeq}`,
            versionNumber: nextVersionNumber,
            fileName: values.file.file.name,
            fileType: values.file.fileType,
            mimeType: values.file.mimeType,
            fileSizeBytes: values.file.fileSizeBytes,
            uploadDate: todayIso,
            uploadedById: values.uploadedById,
            versionNotes: values.versionNotes,
            objectUrl: values.file.objectUrl,
            isTemporarySessionFile: true,
            isCurrent: true,
            storageKey: `pending-upload/${doc.id}/v${nextVersionNumber}/${values.file.file.name}`,
          }

          return {
            ...doc,
            currentVersion: nextVersionNumber,
            ragProcessingStatus: 'Ready for Ingestion',
            versions: [
              nextVersion,
              ...doc.versions.map((ver) => ({ ...ver, isCurrent: false })),
            ],
          }
        }),
      )
    },
    [todayIso],
  )

  const handleDeleteDocument = useCallback((documentId: string) => {
    setDocuments((prev) => {
      const target = prev.find((doc) => doc.id === documentId)
      if (target) {
        for (const ver of target.versions) {
          if (ver.isTemporarySessionFile && ver.objectUrl) {
            URL.revokeObjectURL(ver.objectUrl)
          }
        }
      }
      return prev.filter((doc) => doc.id !== documentId)
    })
  }, [])

  const handleCreateConversation = useCallback(
    (projectId: SelectedProjectContext = 'ALL') => {
      const seq = nextChatSeqRef.current
      nextChatSeqRef.current += 1
      const project =
        projectId === 'ALL'
          ? null
          : projects.find((item) => item.id === projectId) ?? null
      const preselectedDocIds = (
        projectId === 'ALL'
          ? documents
          : documents.filter((doc) => doc.projectId === projectId)
      ).map((doc) => doc.id)

      const created: Conversation = {
        id: `#CHAT-${seq}`,
        title: project ? `${project.name} Assistant` : 'New Construction Chat',
        createdAt: todayIso,
        updatedAt: todayIso,
        updatedLabel: 'Just now · Draft',
        selectedProjectId: projectId,
        selectedDocumentIds: preselectedDocIds,
        messages: [],
        hasCustomTitle: Boolean(project),
      }
      setConversations((prev) => [created, ...prev])
      setActiveConversationId(created.id)
      return created.id
    },
    [documents, projects, todayIso],
  )

  const handleRenameConversation = useCallback(
    (conversationId: string, nextTitle: string) => {
      setConversations((prev) =>
        prev.map((item) =>
          item.id === conversationId
            ? { ...item, title: nextTitle, hasCustomTitle: true }
            : item,
        ),
      )
    },
    [],
  )

  const handleUpdateConversation = useCallback(
    (conversationId: string, updater: (prev: Conversation) => Conversation) => {
      setConversations((prev) =>
        prev.map((item) => (item.id === conversationId ? updater(item) : item)),
      )
    },
    [],
  )

  const handleDeleteConversation = useCallback(
    (conversationId: string) => {
      const remaining = conversations.filter((item) => item.id !== conversationId)
      if (remaining.length === 0) {
        const seq = nextChatSeqRef.current
        nextChatSeqRef.current += 1
        const fallback: Conversation = {
          id: `#CHAT-${seq}`,
          title: 'New Construction Chat',
          createdAt: todayIso,
          updatedAt: todayIso,
          updatedLabel: 'Today · Ready',
          selectedProjectId: 'ALL',
          selectedDocumentIds: documents.map((doc) => doc.id),
          messages: [],
          hasCustomTitle: false,
        }
        setConversations([fallback])
        setActiveConversationId(fallback.id)
        return
      }

      setConversations(remaining)
      if (activeConversationId === conversationId) {
        setActiveConversationId(remaining[0].id)
      }
    },
    [activeConversationId, conversations, documents, todayIso],
  )

  const handleAskAiAboutProject = useCallback(
    (projectId: string) => {
      handleCreateConversation(projectId)
      onNavigatePath('/app/ai-assistant')
    },
    [handleCreateConversation, onNavigatePath],
  )

  const handleSelectRoute = useCallback(
    (route: DashboardRoute) => {
      onNavigatePath(route)
    },
    [onNavigatePath],
  )

  const handleMarkNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, readStatus: 'read' } : item,
      ),
    )
  }, [])

  const handleMarkNotificationUnread = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, readStatus: 'unread' } : item,
      ),
    )
  }, [])

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, readStatus: 'read' })),
    )
  }, [])

  const handleDeleteNotification = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== notificationId),
    )
  }, [])

  const handleClearReadNotifications = useCallback(() => {
    setNotifications((prev) =>
      prev.filter((item) => item.readStatus !== 'read'),
    )
  }, [])

  const handleOpenNotificationTarget = useCallback(
    (notification: Notification) => {
      handleMarkNotificationRead(notification.id)
      if (
        notification.targetRoute === '/app/projects' &&
        notification.projectId
      ) {
        handleOpenProjectDetails(notification.projectId)
        return
      }
      handleSelectRoute(notification.targetRoute)
    },
    [handleMarkNotificationRead, handleOpenProjectDetails, handleSelectRoute],
  )

  const handleOpenNotificationSettings = useCallback(() => {
    setSettingsSection('notifications')
    handleSelectRoute('/app/settings')
  }, [handleSelectRoute])

  const handleUpdateProjectStatus = useCallback(
    (projectId: string, status: ProjectStatus) => {
      setProjects((prev) =>
        prev.map((item) =>
          item.id === projectId ? { ...item, status } : item,
        ),
      )
    },
    [],
  )

  const activeTitle = getPageTitleForRoute(activeRoute)
  const pageTitleOverride =
    activeRoute === '/app/projects' && selectedProjectId
      ? 'Project Details'
      : undefined

  return (
    <DashboardShell
      activeRoute={activeRoute}
      pageTitleOverride={pageTitleOverride}
      onSelectRoute={handleSelectRoute}
      onNavigatePath={onNavigatePath}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={notifications}
      onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
      onMarkNotificationRead={handleMarkNotificationRead}
      onMarkNotificationUnread={handleMarkNotificationUnread}
      onDeleteNotification={handleDeleteNotification}
      onOpenNotificationTarget={handleOpenNotificationTarget}
      userProfile={userProfile}
      appearance={appearancePreferences}
      messages={INITIAL_MESSAGES}
    >
      {activeRoute === '/app/dashboard' ? (
        <div className="space-y-4">
          <DashboardKpiRow stats={dashboardKpiStats} />
          <DashboardChartsRow onSelectRoute={handleSelectRoute} />
          <RecentProjectsTable
            projects={recentProjects}
            searchQuery={searchQuery}
            onSelectRoute={handleSelectRoute}
            onOpenProjectDetails={handleOpenProjectDetails}
            onUpdateStatus={handleUpdateProjectStatus}
          />
        </div>
      ) : activeRoute === '/app/projects' && selectedProjectId ? (
        <ProjectDetailsPage
          project={selectedProject}
          allProjects={projectsWithSyncedMetrics}
          tasks={
            selectedProject
              ? tasks.filter((item) => item.projectId === selectedProject.id)
              : []
          }
          allTasks={tasks}
          milestones={
            selectedProject
              ? milestones.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          expenses={
            selectedProject
              ? expenses.filter((item) => item.projectId === selectedProject.id)
              : []
          }
          budgetAdjustments={
            selectedProject
              ? budgetAdjustments.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          teamMembers={teamMembers}
          projectAssignments={projectAssignments}
          teamActivities={teamActivities}
          todayIso={todayIso}
          requestedProjectId={selectedProjectId}
          onBackToProjects={() => handleSelectRoute('/app/projects')}
          onEditProject={handleEditProject}
          onCreateTask={handleCreateTask}
          onEditTask={handleEditTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          onDeleteTask={handleDeleteTask}
          onCreateMilestone={handleCreateMilestone}
          onEditMilestone={handleEditMilestone}
          onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
          onDeleteMilestone={handleDeleteMilestone}
          onCreateExpense={handleCreateExpense}
          onEditExpense={handleEditExpense}
          onUpdatePaymentStatus={handleUpdatePaymentStatus}
          onDeleteExpense={handleDeleteExpense}
          onAdjustProjectBudget={handleAdjustProjectBudget}
          materials={
            selectedProject
              ? enrichedMaterials.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          stockTransactions={
            selectedProject
              ? stockTransactions.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          suppliers={INITIAL_SUPPLIERS}
          onCreateMaterial={handleCreateMaterial}
          onEditMaterial={handleEditMaterial}
          onToggleArchiveMaterial={handleToggleArchiveMaterial}
          onDeleteMaterial={handleDeleteMaterial}
          onRecordStockIn={handleRecordStockIn}
          onRecordStockOut={handleRecordStockOut}
          onAssignMemberToProject={handleAssignMemberToProject}
          onUpdateProjectAssignmentRole={handleUpdateProjectAssignmentRole}
          onRemoveProjectAssignment={handleRemoveProjectAssignment}
          onEditTeamMember={handleEditTeamMember}
          onToggleArchiveTeamMember={handleToggleArchiveTeamMember}
          siteReports={
            selectedProject
              ? siteReports.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          siteIssues={
            selectedProject
              ? siteIssues.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          onCreateSiteReport={handleCreateSiteReport}
          onEditSiteReport={handleEditSiteReport}
          onDeleteSiteReport={handleDeleteSiteReport}
          onCreateSiteIssue={handleCreateSiteIssue}
          onEditSiteIssue={handleEditSiteIssue}
          onUpdateSiteIssueStatus={handleUpdateSiteIssueStatus}
          onDeleteSiteIssue={handleDeleteSiteIssue}
          documents={
            selectedProject
              ? documents.filter(
                  (item) => item.projectId === selectedProject.id,
                )
              : []
          }
          onUploadDocuments={handleUploadDocuments}
          onEditDocumentMetadata={handleEditDocumentMetadata}
          onUploadNewDocumentVersion={handleUploadNewDocumentVersion}
          onDeleteDocument={handleDeleteDocument}
          onAskAiAboutProject={handleAskAiAboutProject}
        />
      ) : activeRoute === '/app/projects' ? (
        <ProjectsPage
          projects={projectsWithSyncedMetrics}
          globalSearchQuery={searchQuery}
          onViewProjectDetails={handleOpenProjectDetails}
          onCreateProject={handleCreateProject}
          onEditProject={handleEditProject}
          onToggleArchiveProject={handleToggleArchiveProject}
          onDeleteProject={handleDeleteProject}
        />
      ) : activeRoute === '/app/tasks' ? (
        <TasksPage
          projects={projectsWithSyncedMetrics}
          tasks={tasks}
          milestones={milestones}
          teamMembers={teamMembers}
          todayIso={todayIso}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onCreateTask={handleCreateTask}
          onEditTask={handleEditTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          onDeleteTask={handleDeleteTask}
          onCreateMilestone={handleCreateMilestone}
          onEditMilestone={handleEditMilestone}
          onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
          onDeleteMilestone={handleDeleteMilestone}
        />
      ) : activeRoute === '/app/budget' ? (
        <BudgetPage
          projects={projectsWithSyncedMetrics}
          expenses={expenses}
          budgetAdjustments={budgetAdjustments}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onCreateExpense={handleCreateExpense}
          onEditExpense={handleEditExpense}
          onUpdatePaymentStatus={handleUpdatePaymentStatus}
          onDeleteExpense={handleDeleteExpense}
          onAdjustProjectBudget={handleAdjustProjectBudget}
        />
      ) : activeRoute === '/app/materials' ? (
        <MaterialsPage
          projects={projectsWithSyncedMetrics}
          materials={enrichedMaterials}
          transactions={stockTransactions}
          suppliers={INITIAL_SUPPLIERS}
          tasks={tasks}
          todayIso={todayIso}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onCreateMaterial={handleCreateMaterial}
          onEditMaterial={handleEditMaterial}
          onToggleArchiveMaterial={handleToggleArchiveMaterial}
          onDeleteMaterial={handleDeleteMaterial}
          onRecordStockIn={handleRecordStockIn}
          onRecordStockOut={handleRecordStockOut}
        />
      ) : activeRoute === '/app/team' ? (
        <TeamPage
          members={teamMembers}
          projects={projectsWithSyncedMetrics}
          assignments={projectAssignments}
          tasks={tasks}
          teamActivities={teamActivities}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onCreateMember={handleCreateTeamMember}
          onEditMember={handleEditTeamMember}
          onToggleArchiveMember={handleToggleArchiveTeamMember}
          onDeleteMember={handleDeleteTeamMember}
        />
      ) : activeRoute === '/app/site-progress' ? (
        <SiteProgressPage
          projects={projectsWithSyncedMetrics}
          reports={siteReports}
          issues={siteIssues}
          tasks={tasks}
          teamMembers={teamMembers}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onCreateReport={handleCreateSiteReport}
          onEditReport={handleEditSiteReport}
          onDeleteReport={handleDeleteSiteReport}
          onCreateIssue={handleCreateSiteIssue}
          onEditIssue={handleEditSiteIssue}
          onUpdateIssueStatus={handleUpdateSiteIssueStatus}
          onDeleteIssue={handleDeleteSiteIssue}
        />
      ) : activeRoute === '/app/documents' ? (
        <DocumentsPage
          documents={documents}
          projects={projectsWithSyncedMetrics}
          tasks={tasks}
          teamMembers={teamMembers}
          todayIso={todayIso}
          globalSearchQuery={searchQuery}
          onOpenProjectDetails={handleOpenProjectDetails}
          onUploadDocuments={handleUploadDocuments}
          onEditDocumentMetadata={handleEditDocumentMetadata}
          onUploadNewVersion={handleUploadNewDocumentVersion}
          onDeleteDocument={handleDeleteDocument}
        />
      ) : activeRoute === '/app/ai-assistant' ? (
        <AiAssistantPage
          conversations={conversations}
          activeConversationId={activeConversationId}
          projects={projectsWithSyncedMetrics}
          tasks={tasks}
          milestones={milestones}
          expenses={expenses}
          siteReports={siteReports}
          siteIssues={siteIssues}
          documents={documents}
          teamMembers={teamMembers}
          todayIso={todayIso}
          onSelectConversation={setActiveConversationId}
          onCreateConversation={handleCreateConversation}
          onRenameConversation={handleRenameConversation}
          onDeleteConversation={handleDeleteConversation}
          onUpdateConversation={handleUpdateConversation}
          onOpenProjectDetails={handleOpenProjectDetails}
          onNavigateDocuments={() => handleSelectRoute('/app/documents')}
          onEditDocumentMetadata={handleEditDocumentMetadata}
          onUploadNewDocumentVersion={handleUploadNewDocumentVersion}
          onDeleteDocument={handleDeleteDocument}
        />
      ) : activeRoute === '/app/reports' ? (
        <ReportsPage
          projects={projectsWithSyncedMetrics}
          tasks={tasks}
          milestones={milestones}
          expenses={expenses}
          budgetAdjustments={budgetAdjustments}
          enrichedMaterials={enrichedMaterials}
          stockTransactions={stockTransactions}
          teamMembers={teamMembers}
          projectAssignments={projectAssignments}
          siteReports={siteReports}
          siteIssues={siteIssues}
          documents={documents}
          todayIso={todayIso}
          onOpenProjectDetails={handleOpenProjectDetails}
        />
      ) : activeRoute === '/app/notifications' ? (
        <NotificationsPage
          notifications={notifications}
          projects={projectsWithSyncedMetrics}
          preferences={notificationPreferences}
          onMarkRead={handleMarkNotificationRead}
          onMarkUnread={handleMarkNotificationUnread}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onDeleteNotification={handleDeleteNotification}
          onClearReadNotifications={handleClearReadNotifications}
          onOpenNotificationTarget={handleOpenNotificationTarget}
          onOpenProjectDetails={handleOpenProjectDetails}
          onOpenNotificationSettings={handleOpenNotificationSettings}
        />
      ) : activeRoute === '/app/settings' ? (
        <SettingsPage
          activeSection={settingsSection}
          onChangeSection={setSettingsSection}
          profile={userProfile}
          company={companySettings}
          notificationPreferences={notificationPreferences}
          appearance={appearancePreferences}
          onSaveProfile={setUserProfile}
          onSaveCompany={setCompanySettings}
          onResetCompany={() => setCompanySettings(INITIAL_COMPANY_SETTINGS)}
          onSaveNotificationPreferences={setNotificationPreferences}
          onChangeAppearance={setAppearancePreferences}
          onSignOut={() => onNavigatePath('/login')}
        />
      ) : (
        <div className="surface-card flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
            <Layers className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-[#18213B]">
            {activeTitle}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#64748B]">
            Navigation is connected to{' '}
            <code className="rounded bg-[#F0F4FF] px-1.5 py-0.5 text-xs text-[#215DE9]">
              {activeRoute}
            </code>
            . Dedicated module views will be built in subsequent tasks after
            dashboard review.
          </p>
          <button
            type="button"
            onClick={() => handleSelectRoute('/app/dashboard')}
            className="bw-btn-primary mt-6 inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Overview</span>
          </button>
        </div>
      )}
    </DashboardShell>
  )
}

import {
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FolderPlus,
  Layers,
  ListTodo,
  MapPin,
  Package,
  Pencil,
  Sparkles,
  Target,
  Truck,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { calculateProjectBudgetMetrics } from '../components/budget/budgetMath'
import { ProjectBudgetTab } from '../components/projects/ProjectBudgetTab'
import { ProjectDocumentsTab } from '../components/projects/ProjectDocumentsTab'
import { ProjectFormModal } from '../components/projects/ProjectFormModal'
import { ProjectMaterialsTab } from '../components/projects/ProjectMaterialsTab'
import { ProjectSiteUpdatesTab } from '../components/projects/ProjectSiteUpdatesTab'
import { ProjectTasksTab } from '../components/projects/ProjectTasksTab'
import { ProjectTeamTab } from '../components/projects/ProjectTeamTab'
import {
  MILESTONE_STATUS_BADGE,
  PROGRESS_BAR_CLASS,
  STATUS_BADGE_CLASS,
  formatDisplayDate,
  formatInrCompact,
} from '../components/projects/projectStatusStyles'
import type {
  DocumentMetadataFormValues,
  NewDocumentVersionFormValues,
  ProjectDocument,
  UploadDocumentsBatchValues,
} from '../types/document'
import type {
  BudgetAdjustment,
  BudgetAdjustmentFormValues,
  Expense,
  ExpenseFormValues,
  PaymentStatus,
} from '../types/budget'
import type {
  Material,
  MaterialFormValues,
  MaterialWithStock,
  StockInFormValues,
  StockOutFormValues,
  StockTransaction,
  Supplier,
} from '../types/material'
import type {
  Project,
  ProjectActivityType,
  ProjectDetailTab,
  ProjectFormValues,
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

interface ProjectDetailsPageProps {
  project: Project | null
  allProjects: Project[]
  tasks: Task[]
  allTasks: Task[]
  milestones: Milestone[]
  expenses: Expense[]
  budgetAdjustments: BudgetAdjustment[]
  teamMembers: TeamMember[]
  projectAssignments: ProjectTeamAssignment[]
  teamActivities: TeamActivityRecord[]
  todayIso: string
  requestedProjectId: string
  onBackToProjects: () => void
  onEditProject: (projectId: string, values: ProjectFormValues) => void
  onCreateTask: (values: TaskFormValues) => Task
  onEditTask: (taskId: string, values: TaskFormValues) => void
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void
  onDeleteTask: (taskId: string) => void
  onCreateMilestone: (values: MilestoneFormValues) => Milestone
  onEditMilestone: (milestoneId: string, values: MilestoneFormValues) => void
  onUpdateMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus,
  ) => void
  onDeleteMilestone: (milestoneId: string) => void
  onCreateExpense: (values: ExpenseFormValues) => Expense
  onEditExpense: (expenseId: string, values: ExpenseFormValues) => void
  onUpdatePaymentStatus: (expenseId: string, status: PaymentStatus) => void
  onDeleteExpense: (expenseId: string) => void
  onAdjustProjectBudget: (
    values: BudgetAdjustmentFormValues,
  ) => BudgetAdjustment | null
  materials: MaterialWithStock[]
  stockTransactions: StockTransaction[]
  suppliers: Supplier[]
  onCreateMaterial: (values: MaterialFormValues) => Material
  onEditMaterial: (materialId: string, values: MaterialFormValues) => void
  onToggleArchiveMaterial: (materialId: string) => void
  onDeleteMaterial: (materialId: string) => boolean
  onRecordStockIn: (values: StockInFormValues) => StockTransaction | null
  onRecordStockOut: (values: StockOutFormValues) => StockTransaction | null
  onAssignMemberToProject: (
    projectId: string,
    values: ProjectAssignmentFormValues,
  ) => void
  onUpdateProjectAssignmentRole: (
    assignmentId: string,
    projectRole: TeamRole,
  ) => void
  onRemoveProjectAssignment: (assignmentId: string) => void
  onEditTeamMember: (memberId: string, values: TeamMemberFormValues) => void
  onToggleArchiveTeamMember: (memberId: string) => void
  siteReports: SiteProgressReport[]
  siteIssues: SiteIssue[]
  onCreateSiteReport: (
    values: SiteProgressReportFormValues,
  ) => SiteProgressReport
  onEditSiteReport: (
    reportId: string,
    values: SiteProgressReportFormValues,
  ) => void
  onDeleteSiteReport: (reportId: string) => void
  onCreateSiteIssue: (values: SiteIssueFormValues) => SiteIssue
  onEditSiteIssue: (issueId: string, values: SiteIssueFormValues) => void
  onUpdateSiteIssueStatus: (issueId: string, status: SiteIssueStatus) => void
  onDeleteSiteIssue: (issueId: string) => void
  documents: ProjectDocument[]
  onUploadDocuments: (values: UploadDocumentsBatchValues) => ProjectDocument[]
  onEditDocumentMetadata: (
    documentId: string,
    values: DocumentMetadataFormValues,
  ) => void
  onUploadNewDocumentVersion: (
    documentId: string,
    values: NewDocumentVersionFormValues,
  ) => void
  onDeleteDocument: (documentId: string) => void
  onAskAiAboutProject?: (projectId: string) => void
}

interface TabItem {
  id: ProjectDetailTab
  label: string
  icon: ComponentType<{ className?: string }>
  placeholderDescription?: string
}

const PROJECT_DETAIL_TABS: TabItem[] = [
  { id: 'overview', label: 'Overview', icon: Building2 },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'materials', label: 'Materials', icon: Package },
  {
    id: 'team',
    label: 'Team',
    icon: Users,
  },
  {
    id: 'site-updates',
    label: 'Site Updates',
    icon: Camera,
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
  },
]

function ActivityIcon({ type }: { type: ProjectActivityType }) {
  switch (type) {
    case 'task_completed':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-700">
          <ClipboardCheck className="h-4 w-4" />
        </span>
      )
    case 'material_delivery':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
          <Truck className="h-4 w-4" />
        </span>
      )
    case 'site_update':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
          <Camera className="h-4 w-4" />
        </span>
      )
    case 'project_created':
    default:
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FA] text-[#4338CA]">
          <FolderPlus className="h-4 w-4" />
        </span>
      )
  }
}

export function ProjectDetailsPage({
  project,
  allProjects,
  tasks,
  allTasks,
  milestones,
  expenses,
  budgetAdjustments,
  teamMembers,
  projectAssignments,
  teamActivities,
  todayIso,
  requestedProjectId,
  onBackToProjects,
  onEditProject,
  onCreateTask,
  onEditTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onCreateMilestone,
  onEditMilestone,
  onUpdateMilestoneStatus,
  onDeleteMilestone,
  onCreateExpense,
  onEditExpense,
  onUpdatePaymentStatus,
  onDeleteExpense,
  onAdjustProjectBudget,
  materials,
  stockTransactions,
  suppliers,
  onCreateMaterial,
  onEditMaterial,
  onToggleArchiveMaterial,
  onDeleteMaterial,
  onRecordStockIn,
  onRecordStockOut,
  onAssignMemberToProject,
  onUpdateProjectAssignmentRole,
  onRemoveProjectAssignment,
  onEditTeamMember,
  onToggleArchiveTeamMember,
  siteReports,
  siteIssues,
  onCreateSiteReport,
  onEditSiteReport,
  onDeleteSiteReport,
  onCreateSiteIssue,
  onEditSiteIssue,
  onUpdateSiteIssueStatus,
  onDeleteSiteIssue,
  documents,
  onUploadDocuments,
  onEditDocumentMetadata,
  onUploadNewDocumentVersion,
  onDeleteDocument,
  onAskAiAboutProject,
}: ProjectDetailsPageProps) {
  const [activeTab, setActiveTab] = useState<ProjectDetailTab>('overview')
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [updateBanner, setUpdateBanner] = useState<string | null>(null)

  if (!project) {
    return (
      <div className="surface-card flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
          <Building2 className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-[#18213B]">
          Project Not Found
        </h2>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B]">
          We could not find a project matching{' '}
          <span className="font-semibold text-[#18213B]">
            #{requestedProjectId}
          </span>
          . It may have been deleted from your local workspace.
        </p>
        <button
          type="button"
          onClick={onBackToProjects}
          className="bw-btn-primary mt-5 inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </button>
      </div>
    )
  }

  const budgetMetrics = calculateProjectBudgetMetrics(
    project.estimatedBudget,
    expenses,
  )
  const remainingBudget = budgetMetrics.remaining
  const budgetUtilizationPct = Math.round(budgetMetrics.utilizationPct)
  const taskCompletionPct =
    project.totalTasks > 0
      ? Math.min(
          100,
          Math.round((project.completedTasks / project.totalTasks) * 100),
        )
      : 0

  const currentTabConfig = PROJECT_DETAIL_TABS.find(
    (tab) => tab.id === activeTab,
  )

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackToProjects}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#215DE9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Projects</span>
            </button>

            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-semibold tracking-tight text-[#18213B] sm:text-2xl">
                {project.name}
              </h2>
              <span className="rounded-lg bg-[#F0F4FF] px-2.5 py-0.5 text-xs font-semibold text-[#215DE9]">
                {project.id}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
              >
                {project.status}
              </span>
              {project.archived && (
                <span className="rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                  Archived
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>{project.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{project.projectType}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                <span>
                  Target Handover:{' '}
                  {formatDisplayDate(project.expectedCompletionDate)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onAskAiAboutProject && (
              <button
                type="button"
                onClick={() => onAskAiAboutProject(project.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-[#AFC5FF] bg-[#F0F4FF] px-3.5 py-2 text-xs font-semibold text-[#215DE9] transition-colors hover:bg-[#E4EDFF]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask AI about this project</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToProjects}
              className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
            >
              All Projects
            </button>
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Project</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Shell */}
        <div
          role="tablist"
          aria-label="Project sections"
          className="mt-5 flex items-center gap-1 overflow-x-auto border-t border-[#E7ECF3] pt-3"
        >
          {PROJECT_DETAIL_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#F0F4FF] font-semibold text-[#215DE9]'
                    : 'text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'tasks' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      isActive
                        ? 'bg-[#215DE9] text-white'
                        : 'bg-[#F7F9FF] text-[#64748B]'
                    }`}
                  >
                    {tasks.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {updateBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{updateBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setUpdateBanner(null)}
            aria-label="Dismiss update confirmation"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Active Tab Content */}
      {activeTab === 'overview' ? (
        <div role="tabpanel" className="space-y-4">
          {/* Project Summary Statistics Row */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div
              className="surface-card p-4"
              style={{
                background:
                  'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
              }}
            >
              <span className="text-xs font-medium text-[#64748B]">
                Overall Progress
              </span>
              <p className="mt-2 text-2xl font-semibold text-[#18213B]">
                {project.progress}%
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                <div
                  className={`h-full rounded-full ${PROGRESS_BAR_CLASS[project.status]}`}
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            <div className="surface-card p-4">
              <span className="text-xs font-medium text-[#64748B]">
                Total Tasks
              </span>
              <p className="mt-2 text-2xl font-semibold text-[#18213B]">
                {project.totalTasks}
              </p>
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                Scheduled project deliverables
              </p>
            </div>

            <div className="surface-card p-4">
              <span className="text-xs font-medium text-[#64748B]">
                Completed Tasks
              </span>
              <p className="mt-2 text-2xl font-semibold text-[#18213B]">
                {project.completedTasks}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                {taskCompletionPct}% of work packages closed
              </p>
            </div>

            <div className="surface-card p-4">
              <span className="text-xs font-medium text-[#64748B]">
                Remaining Budget
              </span>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  remainingBudget < 0 ? 'text-red-600' : 'text-[#18213B]'
                }`}
              >
                {formatInrCompact(remainingBudget)}
              </p>
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                of {formatInrCompact(project.estimatedBudget)} estimated
              </p>
            </div>
          </div>

          {/* Overview Details + Progress Visual */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Project Overview Card */}
            <section className="surface-card p-4 sm:p-5 xl:col-span-7">
              <h3 className="text-base font-semibold text-[#18213B]">
                Project Overview
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                {project.description}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Project Manager
                  </span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${project.managerColor}`}
                    >
                      {project.managerInitials}
                    </span>
                    <span className="text-xs font-semibold text-[#18213B]">
                      {project.manager}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Client Name
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-[#18213B]">
                    {project.clientName}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Start Date
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-[#18213B]">
                    {formatDisplayDate(project.startDate)}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Expected Completion
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-[#18213B]">
                    {formatDisplayDate(project.expectedCompletionDate)}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Estimated Budget
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-[#18213B]">
                    {formatInrCompact(project.estimatedBudget)}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Current Progress
                  </span>
                  <p className="mt-1.5 text-xs font-semibold text-[#215DE9]">
                    {project.progress}% ({project.status})
                  </p>
                </div>
              </div>
            </section>

            {/* Progress Overview Chart / Indicator */}
            <section className="surface-card flex flex-col justify-between p-4 sm:p-5 xl:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#18213B]">
                      Progress Overview
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Execution vs. task completion and spend burn
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                  >
                    {project.progress}%
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#18213B]">
                        Schedule Execution
                      </span>
                      <span className="font-semibold text-[#18213B]">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                      <div
                        className={`h-full rounded-full ${PROGRESS_BAR_CLASS[project.status]}`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#18213B]">
                        Task Completion ({project.completedTasks}/
                        {project.totalTasks})
                      </span>
                      <span className="font-semibold text-[#18213B]">
                        {taskCompletionPct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                      <div
                        className="h-full rounded-full bg-[#63D2A1]"
                        style={{ width: `${taskCompletionPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#18213B]">
                        Budget Utilized ({formatInrCompact(project.budgetSpent)})
                      </span>
                      <span className="font-semibold text-[#18213B]">
                        {budgetUtilizationPct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                      <div
                        className="h-full rounded-full bg-[#215DE9]"
                        style={{
                          width: `${Math.min(100, budgetUtilizationPct)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5 text-xs">
                <span className="text-[#64748B]">Variance Check</span>
                <span className="font-semibold text-[#18213B]">
                  {project.progress >= budgetUtilizationPct
                    ? 'Execution ahead of budget burn'
                    : 'Spend slightly above physical progress'}
                </span>
              </div>
            </section>
          </div>

          {/* Milestones + Recent Activity Row */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Upcoming Milestones */}
            <section className="surface-card p-4 sm:p-5 xl:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
                    <Target className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#18213B]">
                      Upcoming Milestones
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Key construction stage gates and target completion dates
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className="cursor-pointer text-xs font-medium text-[#215DE9] hover:underline"
                >
                  Manage in Tasks
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {project.milestones.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] p-4 text-center text-xs text-[#64748B]">
                    No milestones defined yet. Open the Tasks tab to add a milestone.
                  </p>
                ) : (
                  project.milestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="flex flex-col gap-2 rounded-xl border border-[#E7ECF3] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#18213B]">
                          {milestone.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          Target: {formatDisplayDate(milestone.targetDate)} · Lead:{' '}
                          {milestone.owner}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="text-[11px] font-medium text-[#64748B]">
                          {(milestone.linkedTaskCount ?? 0) > 0
                            ? `${milestone.completedTaskCount ?? 0}/${milestone.linkedTaskCount} tasks (${milestone.completion}%)`
                            : 'No linked tasks'}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${MILESTONE_STATUS_BADGE[milestone.status]}`}
                        >
                          Stage: {milestone.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Recent Project Activity */}
            <section className="surface-card p-4 sm:p-5 xl:col-span-6">
              <h3 className="text-base font-semibold text-[#18213B]">
                Recent Project Activity
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Latest project events, task closures, site logs, and deliveries
              </p>

              <div className="mt-4 space-y-3">
                {project.activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 rounded-xl border border-[#E7ECF3] bg-white p-3.5"
                  >
                    <ActivityIcon type={activity.type} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#18213B]">
                          {activity.title}
                        </p>
                        <span className="text-[11px] text-[#64748B]">
                          {activity.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {activity.description}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#18213B]">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F0F4FF] text-[9px] font-semibold text-[#215DE9]">
                          {activity.actorInitials}
                        </span>
                        <span>{activity.actor}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : activeTab === 'tasks' ? (
        <ProjectTasksTab
          project={project}
          allProjects={allProjects}
          tasks={tasks}
          milestones={milestones}
          teamMembers={teamMembers}
          todayIso={todayIso}
          onCreateTask={onCreateTask}
          onEditTask={onEditTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
          onDeleteTask={onDeleteTask}
          onCreateMilestone={onCreateMilestone}
          onEditMilestone={onEditMilestone}
          onUpdateMilestoneStatus={onUpdateMilestoneStatus}
          onDeleteMilestone={onDeleteMilestone}
        />
      ) : activeTab === 'budget' ? (
        <ProjectBudgetTab
          project={project}
          allProjects={allProjects}
          expenses={expenses}
          budgetAdjustments={budgetAdjustments}
          onCreateExpense={onCreateExpense}
          onEditExpense={onEditExpense}
          onUpdatePaymentStatus={onUpdatePaymentStatus}
          onDeleteExpense={onDeleteExpense}
          onAdjustProjectBudget={onAdjustProjectBudget}
        />
      ) : activeTab === 'materials' ? (
        <ProjectMaterialsTab
          project={project}
          allProjects={allProjects}
          materials={materials}
          transactions={stockTransactions}
          suppliers={suppliers}
          tasks={tasks}
          todayIso={todayIso}
          onCreateMaterial={onCreateMaterial}
          onEditMaterial={onEditMaterial}
          onToggleArchiveMaterial={onToggleArchiveMaterial}
          onDeleteMaterial={onDeleteMaterial}
          onRecordStockIn={onRecordStockIn}
          onRecordStockOut={onRecordStockOut}
        />
      ) : activeTab === 'team' ? (
        <ProjectTeamTab
          project={project}
          allProjects={allProjects}
          teamMembers={teamMembers}
          allAssignments={projectAssignments}
          tasks={allTasks}
          teamActivities={teamActivities}
          onAssignMember={onAssignMemberToProject}
          onUpdateAssignmentRole={onUpdateProjectAssignmentRole}
          onRemoveAssignment={onRemoveProjectAssignment}
          onEditMember={onEditTeamMember}
          onToggleArchiveMember={onToggleArchiveTeamMember}
        />
      ) : activeTab === 'site-updates' ? (
        <ProjectSiteUpdatesTab
          project={project}
          allProjects={allProjects}
          reports={siteReports}
          issues={siteIssues}
          tasks={tasks}
          teamMembers={teamMembers}
          onCreateReport={onCreateSiteReport}
          onEditReport={onEditSiteReport}
          onDeleteReport={onDeleteSiteReport}
          onCreateIssue={onCreateSiteIssue}
          onEditIssue={onEditSiteIssue}
          onUpdateIssueStatus={onUpdateSiteIssueStatus}
          onDeleteIssue={onDeleteSiteIssue}
        />
      ) : activeTab === 'documents' ? (
        <ProjectDocumentsTab
          project={project}
          allProjects={allProjects}
          documents={documents}
          tasks={tasks}
          teamMembers={teamMembers}
          todayIso={todayIso}
          onUploadDocuments={onUploadDocuments}
          onEditDocumentMetadata={onEditDocumentMetadata}
          onUploadNewVersion={onUploadNewDocumentVersion}
          onDeleteDocument={onDeleteDocument}
        />
      ) : (
        /* Clearly Labeled Placeholders for Upcoming Project Tabs */
        <section
          role="tabpanel"
          className="surface-card flex min-h-[340px] flex-col items-center justify-center p-8 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
            {currentTabConfig && <currentTabConfig.icon className="h-6 w-6" />}
          </span>
          <h3 className="mt-4 text-lg font-semibold text-[#18213B]">
            {currentTabConfig?.label} — Module Placeholder
          </h3>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#64748B] sm:text-sm">
            {currentTabConfig?.placeholderDescription}
          </p>
          <span className="mt-4 rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-1 text-[11px] font-medium text-[#64748B]">
            Project Context: {project.name} ({project.id})
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="bw-btn-secondary mt-5 cursor-pointer px-4 py-2 text-xs font-medium"
          >
            Return to Overview Tab
          </button>
        </section>
      )}

      {/* Edit Project Modal */}
      <ProjectFormModal
        isOpen={isEditOpen}
        mode="edit"
        initialProject={project}
        onClose={() => setIsEditOpen(false)}
        onSubmit={(values) => {
          onEditProject(project.id, values)
          setIsEditOpen(false)
          setUpdateBanner(`Updated project details for "${values.name}".`)
        }}
      />
    </div>
  )
}

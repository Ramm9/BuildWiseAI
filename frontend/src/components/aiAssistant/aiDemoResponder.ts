import type {
  AssistantMessageBlock,
  AssistantResponse,
  SelectedProjectContext,
  SourceCitation,
} from '../../types/aiAssistant'
import type { Expense } from '../../types/budget'
import type { DocumentCategory, ProjectDocument } from '../../types/document'
import type { Project } from '../../types/project'
import type { SiteIssue, SiteProgressReport } from '../../types/siteProgress'
import type { Milestone, Task } from '../../types/task'
import {
  calculatePortfolioBudgetSummary,
  calculateProjectBudgetMetrics,
} from '../budget/budgetMath'
import {
  formatDisplayDate,
  formatInrCompact,
} from '../projects/projectStatusStyles'
import {
  addDaysIsoDate,
  getMilestoneTaskSummary,
  isTaskOverdue,
} from '../tasks/taskStatusStyles'

export type DemoQuestionIntent =
  | 'error_simulation'
  | 'project_summary'
  | 'milestones'
  | 'safety'
  | 'risks'
  | 'site_progress'
  | 'budget'
  | 'unsupported'

export interface DemoResponderInput {
  prompt: string
  selectedProjectId: SelectedProjectContext
  selectedDocumentIds: string[]
  todayIso: string
  projects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  expenses: Expense[]
  siteReports: SiteProgressReport[]
  siteIssues: SiteIssue[]
  documents: ProjectDocument[]
}

export type DemoResponderResult =
  | {
      kind: 'error'
      errorMessage: string
      retryPrompt: string
    }
  | {
      kind: 'success'
      summaryText: string
      response: AssistantResponse
    }

export function deriveConversationGroup(
  updatedAtIso: string,
  todayIso: string,
): 'recent' | 'older' {
  const cutoff = addDaysIsoDate(todayIso, -7)
  return updatedAtIso >= cutoff ? 'recent' : 'older'
}

export function normalizeQuestionIntent(prompt: string): DemoQuestionIntent {
  const normalized = prompt.trim().toLowerCase()
  if (!normalized) return 'unsupported'

  if (
    normalized === 'simulate error' ||
    normalized === 'test error' ||
    normalized === 'test error state' ||
    normalized.includes('simulate error')
  ) {
    return 'error_simulation'
  }

  if (
    normalized.includes('safety') ||
    normalized.includes('ehs') ||
    normalized.includes('ppe') ||
    normalized.includes('harness') ||
    normalized.includes('hydro-test') ||
    normalized.includes('hazard')
  ) {
    return 'safety'
  }

  if (
    normalized.includes('milestone') ||
    normalized.includes('target date') ||
    normalized.includes('upcoming')
  ) {
    return 'milestones'
  }

  if (
    normalized.includes('risk') ||
    normalized.includes('delay') ||
    normalized.includes('overdue') ||
    normalized.includes('blocker') ||
    normalized.includes('at risk')
  ) {
    return 'risks'
  }

  if (
    normalized.includes('site progress') ||
    normalized.includes('daily report') ||
    normalized.includes('site update') ||
    normalized.includes('site log')
  ) {
    return 'site_progress'
  }

  if (
    normalized.includes('budget') ||
    normalized.includes('expense') ||
    normalized.includes('spending') ||
    normalized.includes('spent') ||
    normalized.includes('cost') ||
    normalized.includes('ra bill')
  ) {
    return 'budget'
  }

  if (
    normalized.includes('summarize') ||
    normalized.includes('summary') ||
    normalized.includes('overview') ||
    normalized.includes('project')
  ) {
    return 'project_summary'
  }

  return 'unsupported'
}

function buildIllustrativeCitations(
  selectedDocs: ProjectDocument[],
  preferredCategories: DocumentCategory[],
): SourceCitation[] {
  if (selectedDocs.length === 0) return []

  const ranked = [...selectedDocs].sort((a, b) => {
    const aPreferred = preferredCategories.includes(a.category) ? 0 : 1
    const bPreferred = preferredCategories.includes(b.category) ? 0 : 1
    if (aPreferred !== bPreferred) return aPreferred - bPreferred
    return a.id.localeCompare(b.id)
  })

  return ranked.slice(0, 3).map((doc) => ({
    id: `cit-${doc.id}`,
    documentId: doc.id,
    documentName: doc.name,
    category: doc.category,
    pageNumber: null,
    excerpt: null,
    isIllustrative: true,
    ragProcessingStatus: doc.ragProcessingStatus,
    illustrativeNote: `Illustrative metadata preview — ${doc.description} Page references and extracted document passages require future Django backend RAG indexing.`,
  }))
}

function resolveContextNotice(
  projectDocs: ProjectDocument[],
  selectedDocs: ProjectDocument[],
): {
  responseState: AssistantResponse['responseState']
  demoNotice: string
} {
  if (projectDocs.length === 0) {
    return {
      responseState: 'no-documents-available',
      demoNotice:
        'No documents exist in the library for the active project scope yet. Metrics below come strictly from canonical project, task, budget, and site modules; RAG retrieval requires uploading documents and integrating the Django backend.',
    }
  }

  if (selectedDocs.length === 0) {
    return {
      responseState: 'no-documents-selected',
      demoNotice:
        'No context documents are selected in the Project Context panel, so no source citations were attached. Select documents on the right to prepare future RAG scope.',
    }
  }

  const readyCount = selectedDocs.filter(
    (item) => item.ragProcessingStatus === 'Ready for Ingestion',
  ).length
  const pendingCount = selectedDocs.length - readyCount

  return {
    responseState: 'backend-pending',
    demoNotice: `Frontend Demo Mode · ${selectedDocs.length} context document${selectedDocs.length === 1 ? '' : 's'} selected (${readyCount} Ready for Ingestion, ${pendingCount} Pending Backend Indexing). Responses use structured workspace data; real RAG embeddings & LLM inference require Django backend integration.`,
  }
}

export function generateDemoAssistantResponse(
  input: DemoResponderInput,
): DemoResponderResult {
  const {
    prompt,
    selectedProjectId,
    selectedDocumentIds,
    todayIso,
    projects,
    tasks,
    milestones,
    expenses,
    siteReports,
    siteIssues,
    documents,
  } = input

  const intent = normalizeQuestionIntent(prompt)
  if (intent === 'error_simulation') {
    return {
      kind: 'error',
      retryPrompt: prompt,
      errorMessage:
        'Simulated preview failure triggered cleanly. No backend API or LLM call was attempted — use Retry or choose another prompt.',
    }
  }

  const activeProjects = projects.filter((item) => !item.archived)
  const scopedProject =
    selectedProjectId === 'ALL'
      ? null
      : projects.find((item) => item.id === selectedProjectId) ?? null
  const scopedProjects = scopedProject ? [scopedProject] : activeProjects
  const scopedProjectIds = new Set(scopedProjects.map((item) => item.id))
  const scopeLabel = scopedProject
    ? `${scopedProject.name} (${scopedProject.id})`
    : `All Active Projects (${activeProjects.length})`

  const scopedTasks = tasks.filter((item) => scopedProjectIds.has(item.projectId))
  const scopedMilestones = milestones.filter((item) =>
    scopedProjectIds.has(item.projectId),
  )
  const scopedExpenses = expenses.filter((item) =>
    scopedProjectIds.has(item.projectId),
  )
  const scopedReports = [...siteReports]
    .filter((item) => scopedProjectIds.has(item.projectId))
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate))
  const scopedIssues = siteIssues.filter((item) =>
    scopedProjectIds.has(item.projectId),
  )
  const projectDocs =
    selectedProjectId === 'ALL'
      ? documents
      : documents.filter((item) => item.projectId === selectedProjectId)
  const selectedDocs = projectDocs.filter((item) =>
    selectedDocumentIds.includes(item.id),
  )

  if (intent === 'unsupported') {
    return {
      kind: 'success',
      summaryText: `Demo response unavailable for custom query under ${scopeLabel}.`,
      response: {
        responseState: 'demo-unavailable',
        demoNotice:
          'Frontend Demo Mode does not run a live LLM or RAG semantic search engine, so unmapped custom prompts are not answered with fabricated AI prose.',
        citations: [],
        blocks: [
          {
            type: 'heading',
            text: 'Demo Response Unavailable for This Question',
          },
          {
            type: 'paragraph',
            text: `BuildWise AI Assistant is currently operating in deterministic Frontend Demo Mode scoped to ${scopeLabel}. Live custom Q&A over construction contracts, drawings, and field reports will activate after Django + pgvector + LLM backend integration.`,
          },
          {
            type: 'list',
            items: [
              'Try asking for a Project Summary ("Summarize my construction project.")',
              'Ask about Upcoming Milestones ("What are the upcoming project milestones?")',
              'Inspect Safety Requirements ("Explain the safety requirements in my documents.")',
              'Review Project Risks, Recent Site Progress, or Budget Status using the suggested prompts below.',
            ],
          },
        ],
      },
    }
  }

  const contextNotice = resolveContextNotice(projectDocs, selectedDocs)

  if (intent === 'project_summary') {
    const completedTasks = scopedTasks.filter(
      (t) => t.status === 'Completed',
    ).length
    const overdueTasks = scopedTasks.filter((t) =>
      isTaskOverdue(t, todayIso),
    ).length
    const avgProgress =
      scopedProjects.length > 0
        ? Math.round(
            scopedProjects.reduce((sum, p) => sum + p.progress, 0) /
              scopedProjects.length,
          )
        : 0

    const tableRows = scopedProjects.slice(0, 6).map((p) => {
      const pExpenses = expenses.filter((e) => e.projectId === p.id)
      const metrics = calculateProjectBudgetMetrics(p.estimatedBudget, pExpenses)
      return [
        `${p.id} · ${p.name}`,
        p.status,
        `${p.progress}%`,
        `${formatInrCompact(metrics.spent)} / ${formatInrCompact(metrics.allocated)}`,
      ]
    })

    const blocks: AssistantMessageBlock[] = [
      {
        type: 'heading',
        text: `Construction Project Summary — ${scopeLabel}`,
      },
      {
        type: 'paragraph',
        text: scopedProject
          ? `${scopedProject.description} Managed by ${scopedProject.manager} at ${scopedProject.location} (${scopedProject.projectType}) with target handover on ${formatDisplayDate(scopedProject.expectedCompletionDate)}.`
          : `Portfolio overview across ${scopedProjects.length} active construction projects with an average schedule progress of ${avgProgress}%, ${completedTasks} of ${scopedTasks.length} tracked tasks completed, and ${overdueTasks} overdue tasks.`,
      },
      {
        type: 'list',
        items: [
          `Execution & Tasks: ${completedTasks} completed, ${scopedTasks.length - completedTasks} remaining (${overdueTasks} overdue relative to ${formatDisplayDate(todayIso)}).`,
          `Milestones & Site Logs: ${scopedMilestones.length} tracked milestones and ${scopedReports.length} daily site report${scopedReports.length === 1 ? '' : 's'} logged.`,
          `Context Documents: ${selectedDocs.length} selected out of ${projectDocs.length} document${projectDocs.length === 1 ? '' : 's'} in scope.`,
        ],
      },
      {
        type: 'table',
        headers: ['Project', 'Status', 'Progress', 'Spent / Allocated'],
        rows: tableRows,
      },
    ]

    return {
      kind: 'success',
      summaryText: `Project summary for ${scopeLabel} using workspace data.`,
      response: {
        ...contextNotice,
        blocks,
        citations: buildIllustrativeCitations(selectedDocs, [
          'Contracts & Agreements',
          'Reports',
          'Architectural Drawings',
        ]),
      },
    }
  }

  if (intent === 'milestones') {
    const upcoming = [...scopedMilestones]
      .filter((m) => m.status !== 'Completed')
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    const completedCount = scopedMilestones.filter(
      (m) => m.status === 'Completed',
    ).length

    const rows = (upcoming.length > 0 ? upcoming : scopedMilestones)
      .slice(0, 6)
      .map((ms) => {
        const summary = getMilestoneTaskSummary(ms, scopedTasks)
        const projName =
          projects.find((p) => p.id === ms.projectId)?.name ?? ms.projectId
        return [
          ms.name,
          projName,
          formatDisplayDate(ms.targetDate),
          `${ms.status} (${summary.completed}/${summary.total} tasks)`,
        ]
      })

    const blocks: AssistantMessageBlock[] = [
      {
        type: 'heading',
        text: `Upcoming Project Milestones — ${scopeLabel}`,
      },
      {
        type: 'paragraph',
        text: `${upcoming.length} milestone${upcoming.length === 1 ? ' is' : 's are'} currently Pending or In Progress (${completedCount} already marked Completed across this scope).`,
      },
      ...(upcoming.length > 0
        ? [
            {
              type: 'list' as const,
              items: upcoming.slice(0, 4).map((ms) => {
                const summary = getMilestoneTaskSummary(ms, scopedTasks)
                return `${ms.name} (Target: ${formatDisplayDate(ms.targetDate)} · Owner: ${ms.ownerName}): Currently ${ms.status} with ${summary.completed}/${summary.total} linked tasks finished (${summary.completionPercentage}%).`
              }),
            },
          ]
        : [
            {
              type: 'paragraph' as const,
              text: 'All tracked milestones for the selected scope are marked Completed.',
            },
          ]),
      ...(rows.length > 0
        ? [
            {
              type: 'table' as const,
              headers: ['Milestone', 'Project', 'Target Date', 'Stage & Tasks'],
              rows,
            },
          ]
        : []),
    ]

    return {
      kind: 'success',
      summaryText: `Upcoming milestones breakdown for ${scopeLabel}.`,
      response: {
        ...contextNotice,
        blocks,
        citations: buildIllustrativeCitations(selectedDocs, [
          'Contracts & Agreements',
          'Engineering Documents',
          'Permits & Approvals',
        ]),
      },
    }
  }

  if (intent === 'safety') {
    const safetyDocs = selectedDocs.filter(
      (d) =>
        d.category === 'Safety Documents' ||
        d.category === 'Engineering Documents' ||
        d.category === 'Permits & Approvals',
    )
    const openSafetyIssues = scopedIssues.filter(
      (issue) => issue.status !== 'Resolved',
    )

    const items: string[] = []
    for (const doc of safetyDocs.slice(0, 4)) {
      items.push(
        `${doc.name} (${doc.id} · ${doc.category} · ${doc.ragProcessingStatus}): ${doc.description}`,
      )
    }
    if (items.length === 0 && selectedDocs.length > 0) {
      items.push(
        `No Safety/Engineering SOPs were among the ${selectedDocs.length} currently checked document(s); select safety documents in the right Context Panel to inspect safety-specific metadata.`,
      )
    } else if (selectedDocs.length === 0) {
      items.push(
        'No context documents are attached right now. Select safety documents (for example EHS Method Statements or Hydro-Test Specs) in the Project Context panel.',
      )
    }

    if (openSafetyIssues.length > 0) {
      items.push(
        `Active site attention items (${openSafetyIssues.length} unresolved site issues tracked in Site Progress) should be reviewed alongside site EHS checks.`,
      )
    }

    const blocks: AssistantMessageBlock[] = [
      {
        type: 'heading',
        text: `Safety & Compliance Documentation Overview — ${scopeLabel}`,
      },
      {
        type: 'paragraph',
        text: 'Frontend Demo Mode summarizes document titles, categories, and registered descriptions from your selected context documents. Verbatim clause extraction from PDFs requires backend RAG indexing.',
      },
      {
        type: 'list',
        items,
      },
      ...(selectedDocs.length > 0
        ? [
            {
              type: 'table' as const,
              headers: ['Document ID', 'Category', 'RAG Preparation Status'],
              rows: selectedDocs.slice(0, 5).map((doc) => [
                `${doc.id} · ${doc.name}`,
                doc.category,
                doc.ragProcessingStatus,
              ]),
            },
          ]
        : []),
    ]

    return {
      kind: 'success',
      summaryText: `Safety documentation overview for ${scopeLabel}.`,
      response: {
        ...contextNotice,
        blocks,
        citations: buildIllustrativeCitations(selectedDocs, [
          'Safety Documents',
          'Engineering Documents',
          'Permits & Approvals',
        ]),
      },
    }
  }

  if (intent === 'risks') {
    const overdueTasks = scopedTasks.filter((t) =>
      isTaskOverdue(t, todayIso),
    )
    const atRiskProjects = scopedProjects.filter(
      (p) => p.status === 'At Risk' || p.status === 'Delayed',
    )
    const openIssues = scopedIssues.filter((i) => i.status !== 'Resolved')
    const overdueExpenses = scopedExpenses.filter(
      (e) => e.paymentStatus === 'Overdue',
    )

    const riskBullets: string[] = []
    if (atRiskProjects.length > 0) {
      riskBullets.push(
        `Schedule Status Alerts: ${atRiskProjects.map((p) => `${p.name} (${p.status} · ${p.progress}%)`).join('; ')}.`,
      )
    }
    if (overdueTasks.length > 0) {
      riskBullets.push(
        `Overdue Tasks (${overdueTasks.length}): ${overdueTasks
          .slice(0, 3)
          .map((t) => `${t.id} ${t.title} (due ${formatDisplayDate(t.dueDate)})`)
          .join('; ')}.`,
      )
    } else {
      riskBullets.push('Overdue Tasks: 0 overdue tasks detected in the selected scope.')
    }
    if (openIssues.length > 0) {
      riskBullets.push(
        `Open / In-Progress Site Issues (${openIssues.length}): ${openIssues
          .slice(0, 3)
          .map((i) => `${i.id} ${i.title} [${i.severity} · ${i.status}]`)
          .join('; ')}.`,
      )
    } else {
      riskBullets.push('Site Issues: No open field issues logged in the selected scope.')
    }
    if (overdueExpenses.length > 0) {
      riskBullets.push(
        `Overdue Financial Payments: ${overdueExpenses.length} expense invoice${overdueExpenses.length === 1 ? '' : 's'} marked Overdue.`,
      )
    }

    const blocks: AssistantMessageBlock[] = [
      {
        type: 'heading',
        text: `Project Risk & Blocker Assessment — ${scopeLabel}`,
      },
      {
        type: 'paragraph',
        text: 'Risk signals below are aggregated deterministically from live Tasks, Site Progress issues, Project status indicators, and Budget payment records.',
      },
      {
        type: 'list',
        items: riskBullets,
      },
      {
        type: 'table',
        headers: ['Risk Indicator', 'Observed Count / Status', 'Module Source'],
        rows: [
          [
            'At-Risk / Delayed Projects',
            `${atRiskProjects.length} project(s)`,
            'Projects Management',
          ],
          [
            'Overdue Tasks',
            `${overdueTasks.length} task(s)`,
            'Tasks & Milestones',
          ],
          [
            'Unresolved Site Issues',
            `${openIssues.length} issue(s)`,
            'Site Progress',
          ],
          [
            'Overdue Invoices',
            `${overdueExpenses.length} expense(s)`,
            'Budget & Expenses',
          ],
        ],
      },
    ]

    return {
      kind: 'success',
      summaryText: `Risk assessment for ${scopeLabel}.`,
      response: {
        ...contextNotice,
        blocks,
        citations: buildIllustrativeCitations(selectedDocs, [
          'Reports',
          'Safety Documents',
          'Engineering Documents',
        ]),
      },
    }
  }

  if (intent === 'site_progress') {
    const latestReports = scopedReports.slice(0, 4)
    const openIssuesCount = scopedIssues.filter(
      (i) => i.status !== 'Resolved',
    ).length

    const blocks: AssistantMessageBlock[] = [
      {
        type: 'heading',
        text: `Recent Site Progress Logs — ${scopeLabel}`,
      },
      {
        type: 'paragraph',
        text:
          latestReports.length > 0
            ? `Showing ${latestReports.length} recent daily site report${latestReports.length === 1 ? '' : 's'} alongside ${openIssuesCount} unresolved site issue${openIssuesCount === 1 ? '' : 's'}.`
            : 'No daily site progress reports have been logged for this project scope yet.',
      },
      ...(latestReports.length > 0
        ? [
            {
              type: 'list' as const,
              items: latestReports.map((rep) => {
                const projName =
                  projects.find((p) => p.id === rep.projectId)?.name ??
                  rep.projectId
                return `${rep.id} (${projName} · ${formatDisplayDate(rep.reportDate)} · ${rep.reportedProgress}% reported): ${rep.workCompleted}`
              }),
            },
            {
              type: 'table' as const,
              headers: ['Report ID', 'Date', 'Reported %', 'Delays / Photos'],
              rows: latestReports.map((rep) => [
                rep.id,
                formatDisplayDate(rep.reportDate),
                `${rep.reportedProgress}%`,
                `${rep.photos.length} photo(s) · ${rep.issuesOrDelays ? 'Notes logged' : 'None'}`,
              ]),
            },
          ]
        : []),
    ]

    return {
      kind: 'success',
      summaryText: `Recent site progress summary for ${scopeLabel}.`,
      response: {
        ...contextNotice,
        blocks,
        citations: buildIllustrativeCitations(selectedDocs, [
          'Reports',
          'Architectural Drawings',
          'Structural Drawings',
        ]),
      },
    }
  }

  // Budget status intent
  const portfolioSummary = scopedProject
    ? null
    : calculatePortfolioBudgetSummary(scopedProjects, expenses)

  const singleMetrics = scopedProject
    ? calculateProjectBudgetMetrics(
        scopedProject.estimatedBudget,
        scopedExpenses,
      )
    : null

  const budgetRows = scopedProjects.slice(0, 6).map((p) => {
    const pExpenses = expenses.filter((e) => e.projectId === p.id)
    const metrics = calculateProjectBudgetMetrics(p.estimatedBudget, pExpenses)
    return [
      `${p.id} · ${p.name}`,
      formatInrCompact(metrics.allocated),
      formatInrCompact(metrics.spent),
      `${metrics.utilizationPct.toFixed(1)}% (${metrics.status})`,
    ]
  })

  const blocks: AssistantMessageBlock[] = [
    {
      type: 'heading',
      text: `Budget & Expense Utilization — ${scopeLabel}`,
    },
    {
      type: 'paragraph',
      text: singleMetrics
        ? `Allocated budget is ${formatInrCompact(singleMetrics.allocated)}, with ${formatInrCompact(singleMetrics.spent)} recorded across ${scopedExpenses.length} expense entries (${singleMetrics.utilizationPct.toFixed(1)}% utilized · Health: ${singleMetrics.status}).`
        : portfolioSummary
          ? `Portfolio total allocated budget across active projects is ${formatInrCompact(portfolioSummary.totalAllocated)}, with ${formatInrCompact(portfolioSummary.totalSpent)} spent (${portfolioSummary.utilizationPct.toFixed(1)}% utilization) and ${formatInrCompact(portfolioSummary.remainingBudget)} remaining.`
          : 'No active project budgets available.',
    },
    {
      type: 'list',
      items: [
        singleMetrics
          ? `Remaining Budget: ${formatInrCompact(singleMetrics.remaining)} for future subcontractor bills and materials.`
          : `Unpaid / Pending / Overdue Payables: ${formatInrCompact(portfolioSummary?.pendingOrOverdueAmount ?? 0)} (${portfolioSummary?.overdueCount ?? 0} overdue invoice(s)).`,
        'Expense breakdowns reflect real client-side state in Budget & Expenses; scanned invoice PDF line-items will parse via Django RAG once connected.',
      ],
    },
    ...(budgetRows.length > 0
      ? [
          {
            type: 'table' as const,
            headers: ['Project', 'Allocated', 'Spent', 'Utilization'],
            rows: budgetRows,
          },
        ]
      : []),
  ]

  return {
    kind: 'success',
    summaryText: `Budget status breakdown for ${scopeLabel}.`,
    response: {
      ...contextNotice,
      blocks,
      citations: buildIllustrativeCitations(selectedDocs, [
        'Invoices & Bills',
        'Contracts & Agreements',
        'Reports',
      ]),
    },
  }
}

export function formatAssistantResponseForCopy(
  content: string,
  response?: AssistantResponse,
): string {
  if (!response) return content
  const lines: string[] = []
  for (const block of response.blocks) {
    if (block.type === 'heading') {
      lines.push(`## ${block.text}`)
    } else if (block.type === 'paragraph') {
      lines.push(block.text)
    } else if (block.type === 'list') {
      for (const item of block.items) {
        lines.push(`- ${item}`)
      }
    } else if (block.type === 'table') {
      lines.push(`| ${block.headers.join(' | ')} |`)
      for (const row of block.rows) {
        lines.push(`| ${row.join(' | ')} |`)
      }
    }
    lines.push('')
  }
  if (response.citations.length > 0) {
    lines.push('Illustrative Source Citations:')
    for (const cit of response.citations) {
      lines.push(`- ${cit.documentId}: ${cit.documentName} (${cit.category})`)
    }
    lines.push('')
  }
  lines.push(`[${response.demoNotice}]`)
  return lines.join('\n').trim()
}

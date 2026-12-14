import {
  AlertTriangle,
  ArrowRight,
  Info,
  MessageSquare,
  PanelRightOpen,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  ChatMessage,
  Conversation,
  MessageFeedback,
  SelectedProjectContext,
} from '../types/aiAssistant'
import type { Expense } from '../types/budget'
import type {
  DocumentMetadataFormValues,
  NewDocumentVersionFormValues,
  ProjectDocument,
} from '../types/document'
import type { Project } from '../types/project'
import type { SiteIssue, SiteProgressReport } from '../types/siteProgress'
import type { Milestone, Task } from '../types/task'
import type { TeamMember } from '../types/team'
import { AssistantConfirmModal } from '../components/aiAssistant/AssistantConfirmModal'
import { ChatComposer } from '../components/aiAssistant/ChatComposer'
import { ChatMessageItem } from '../components/aiAssistant/ChatMessageItem'
import { ConversationHistorySidebar } from '../components/aiAssistant/ConversationHistorySidebar'
import { ProjectContextPanel } from '../components/aiAssistant/ProjectContextPanel'
import {
  formatAssistantResponseForCopy,
  generateDemoAssistantResponse,
} from '../components/aiAssistant/aiDemoResponder'
import { DocumentConfirmModal } from '../components/documents/DocumentConfirmModal'
import { DocumentDetailsModal } from '../components/documents/DocumentDetailsModal'
import { DocumentMetadataModal } from '../components/documents/DocumentMetadataModal'
import { DocumentVersionModal } from '../components/documents/DocumentVersionModal'
import { formatCurrentEventTimestamp } from '../components/tasks/taskStatusStyles'
import { SUGGESTED_QUESTIONS } from '../mock/aiAssistantData'

interface AiAssistantPageProps {
  conversations: Conversation[]
  activeConversationId: string
  projects: Project[]
  tasks: Task[]
  milestones: Milestone[]
  expenses: Expense[]
  siteReports: SiteProgressReport[]
  siteIssues: SiteIssue[]
  documents: ProjectDocument[]
  teamMembers: TeamMember[]
  todayIso: string
  onSelectConversation: (conversationId: string) => void
  onCreateConversation: (projectId?: SelectedProjectContext) => void
  onRenameConversation: (conversationId: string, nextTitle: string) => void
  onDeleteConversation: (conversationId: string) => void
  onUpdateConversation: (
    conversationId: string,
    updater: (prev: Conversation) => Conversation,
  ) => void
  onOpenProjectDetails: (projectId: string) => void
  onNavigateDocuments: () => void
  onEditDocumentMetadata: (
    documentId: string,
    values: DocumentMetadataFormValues,
  ) => void
  onUploadNewDocumentVersion: (
    documentId: string,
    values: NewDocumentVersionFormValues,
  ) => void
  onDeleteDocument: (documentId: string) => void
}

export function AiAssistantPage({
  conversations,
  activeConversationId,
  projects,
  tasks,
  milestones,
  expenses,
  siteReports,
  siteIssues,
  documents,
  teamMembers,
  todayIso,
  onSelectConversation,
  onCreateConversation,
  onRenameConversation,
  onDeleteConversation,
  onUpdateConversation,
  onOpenProjectDetails,
  onNavigateDocuments,
  onEditDocumentMetadata,
  onUploadNewDocumentVersion,
  onDeleteDocument,
}: AiAssistantPageProps) {
  const [historySearch, setHistorySearch] = useState('')
  const [composerValue, setComposerValue] = useState('')
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false)
  const [desktopContextCollapsed, setDesktopContextCollapsed] = useState(false)
  const [contextDrawerOpen, setContextDrawerOpen] = useState(false)
  const [deleteConvTarget, setDeleteConvTarget] =
    useState<Conversation | null>(null)
  const [missingSourceNotice, setMissingSourceNotice] = useState<string | null>(
    null,
  )

  const [inspectedDocId, setInspectedDocId] = useState<string | null>(null)
  const [metadataDocTarget, setMetadataDocTarget] =
    useState<ProjectDocument | null>(null)
  const [versionDocTarget, setVersionDocTarget] =
    useState<ProjectDocument | null>(null)
  const [deleteDocTarget, setDeleteDocTarget] =
    useState<ProjectDocument | null>(null)

  const msgSeqRef = useRef(500)
  const pendingTimerRef = useRef<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const activeConversation = useMemo(
    () =>
      conversations.find((item) => item.id === activeConversationId) ??
      conversations[0] ??
      null,
    [conversations, activeConversationId],
  )

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.id, activeConversation?.messages.length])

  const inspectedDocument = useMemo(
    () => documents.find((doc) => doc.id === inspectedDocId) ?? null,
    [documents, inspectedDocId],
  )

  const activeProject = useMemo(() => {
    if (!activeConversation || activeConversation.selectedProjectId === 'ALL') {
      return null
    }
    return (
      projects.find((p) => p.id === activeConversation.selectedProjectId) ?? null
    )
  }, [activeConversation, projects])

  const validSelectedDocIds = useMemo(() => {
    if (!activeConversation) return []
    const existingIds = new Set(documents.map((d) => d.id))
    const scopedDocs =
      activeConversation.selectedProjectId === 'ALL'
        ? documents
        : documents.filter(
            (d) => d.projectId === activeConversation.selectedProjectId,
          )
    const scopedIds = new Set(scopedDocs.map((d) => d.id))
    return activeConversation.selectedDocumentIds.filter(
      (id) => existingIds.has(id) && scopedIds.has(id),
    )
  }, [activeConversation, documents])

  const isGenerating = Boolean(
    activeConversation?.messages.some((msg) => msg.isLoading),
  )

  const openContextControl = () => {
    if (window.innerWidth >= 1280) {
      setDesktopContextCollapsed(false)
    } else {
      setContextDrawerOpen(true)
    }
  }

  const handleOpenSourceDocument = (docId: string) => {
    const exists = documents.some((doc) => doc.id === docId)
    if (!exists) {
      setMissingSourceNotice(
        `Source document ${docId} is no longer in the canonical Documents library.`,
      )
      return
    }
    setMissingSourceNotice(null)
    setInspectedDocId(docId)
  }

  const handleChangeProjectContext = (nextProjectId: SelectedProjectContext) => {
    if (!activeConversation) return
    const nextScopedDocs =
      nextProjectId === 'ALL'
        ? documents
        : documents.filter((doc) => doc.projectId === nextProjectId)
    const preselectedIds = nextScopedDocs.map((doc) => doc.id)

    onUpdateConversation(activeConversation.id, (prev) => ({
      ...prev,
      selectedProjectId: nextProjectId,
      selectedDocumentIds: preselectedIds,
    }))
  }

  const handleToggleDocument = (docId: string) => {
    if (!activeConversation) return
    onUpdateConversation(activeConversation.id, (prev) => {
      const exists = prev.selectedDocumentIds.includes(docId)
      return {
        ...prev,
        selectedDocumentIds: exists
          ? prev.selectedDocumentIds.filter((id) => id !== docId)
          : [...prev.selectedDocumentIds, docId],
      }
    })
  }

  const handleSelectAllScopeDocs = () => {
    if (!activeConversation) return
    const scopedDocs =
      activeConversation.selectedProjectId === 'ALL'
        ? documents
        : documents.filter(
            (doc) => doc.projectId === activeConversation.selectedProjectId,
          )
    onUpdateConversation(activeConversation.id, (prev) => ({
      ...prev,
      selectedDocumentIds: scopedDocs.map((d) => d.id),
    }))
  }

  const handleClearScopeDocs = () => {
    if (!activeConversation) return
    onUpdateConversation(activeConversation.id, (prev) => ({
      ...prev,
      selectedDocumentIds: [],
    }))
  }

  const dispatchDemoTurn = (promptText: string, forceError = false) => {
    if (!activeConversation) return
    const trimmed = promptText.trim()
    if (!trimmed || isGenerating) return

    const convId = activeConversation.id
    const selectedProjectId = activeConversation.selectedProjectId
    const selectedDocsSnapshot = [...validSelectedDocIds]

    const userMsgId = `msg-local-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const assistantMsgId = `msg-local-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const timestamp = formatCurrentEventTimestamp()

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: trimmed,
      timestamp,
    }
    const loadingMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp,
      isLoading: true,
    }

    const derivedTitle =
      !activeConversation.hasCustomTitle &&
      activeConversation.messages.length === 0
        ? trimmed.length > 46
          ? `${trimmed.slice(0, 44)}...`
          : trimmed
        : activeConversation.title

    onUpdateConversation(convId, (prev) => ({
      ...prev,
      title: derivedTitle,
      updatedAt: todayIso,
      updatedLabel: timestamp,
      messages: [...prev.messages, userMsg, loadingMsg],
    }))
    setComposerValue('')

    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current)
    }

    pendingTimerRef.current = window.setTimeout(() => {
      pendingTimerRef.current = null
      const result = forceError
        ? ({
            kind: 'error',
            errorMessage:
              'Simulated preview failure: Frontend Demo Mode cannot connect to a Django RAG backend yet. Click Retry to recover with deterministic local metrics.',
            retryPrompt: trimmed,
          } as const)
        : generateDemoAssistantResponse({
            prompt: trimmed,
            selectedProjectId,
            selectedDocumentIds: selectedDocsSnapshot,
            todayIso,
            projects,
            tasks,
            milestones,
            expenses,
            siteReports,
            siteIssues,
            documents,
          })

      onUpdateConversation(convId, (prev) => ({
        ...prev,
        messages: prev.messages.map((msg) => {
          if (msg.id !== assistantMsgId) return msg
          if (result.kind === 'error') {
            return {
              ...msg,
              isLoading: false,
              errorMessage: result.errorMessage,
              response: {
                blocks: [],
                citations: [],
                responseState: 'error',
                demoNotice: '',
                retryPrompt: result.retryPrompt,
              },
            }
          }
          return {
            ...msg,
            isLoading: false,
            content: formatAssistantResponseForCopy(
              result.summaryText,
              result.response,
            ),
            response: result.response,
          }
        }),
      }))
    }, 360)
  }

  const handleRetryAssistantMessage = (
    assistantMsgId: string,
    retryPrompt: string,
  ) => {
    if (!activeConversation || isGenerating) return
    const convId = activeConversation.id
    const selectedProjectId = activeConversation.selectedProjectId
    const selectedDocsSnapshot = [...validSelectedDocIds]
    const safePrompt =
      retryPrompt.trim().toLowerCase().includes('simulate error')
        ? 'Summarize my construction project.'
        : retryPrompt

    onUpdateConversation(convId, (prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === assistantMsgId
          ? {
              ...msg,
              isLoading: true,
              errorMessage: undefined,
            }
          : msg,
      ),
    }))

    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current)
    }

    pendingTimerRef.current = window.setTimeout(() => {
      pendingTimerRef.current = null
      const result = generateDemoAssistantResponse({
        prompt: safePrompt,
        selectedProjectId,
        selectedDocumentIds: selectedDocsSnapshot,
        todayIso,
        projects,
        tasks,
        milestones,
        expenses,
        siteReports,
        siteIssues,
        documents,
      })

      onUpdateConversation(convId, (prev) => ({
        ...prev,
        updatedLabel: formatCurrentEventTimestamp(),
        messages: prev.messages.map((msg) => {
          if (msg.id !== assistantMsgId) return msg
          if (result.kind === 'error') {
            return {
              ...msg,
              isLoading: false,
              errorMessage: result.errorMessage,
            }
          }
          return {
            ...msg,
            isLoading: false,
            errorMessage: undefined,
            timestamp: formatCurrentEventTimestamp(),
            content: formatAssistantResponseForCopy(
              result.summaryText,
              result.response,
            ),
            response: result.response,
          }
        }),
      }))
    }, 320)
  }

  const handleRegenerateMessage = (assistantMsgId: string) => {
    if (!activeConversation || isGenerating) return
    const idx = activeConversation.messages.findIndex(
      (msg) => msg.id === assistantMsgId,
    )
    if (idx < 0) return

    let precedingUserPrompt = 'Summarize my construction project.'
    for (let i = idx - 1; i >= 0; i -= 1) {
      if (activeConversation.messages[i].role === 'user') {
        precedingUserPrompt = activeConversation.messages[i].content
        break
      }
    }

    handleRetryAssistantMessage(assistantMsgId, precedingUserPrompt)
  }

  const handleMessageFeedback = (
    assistantMsgId: string,
    feedback: MessageFeedback,
  ) => {
    if (!activeConversation) return
    onUpdateConversation(activeConversation.id, (prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === assistantMsgId ? { ...msg, feedback } : msg,
      ),
    }))
  }

  const toggleDesktopContext = () => {
    setDesktopContextCollapsed((prev) => !prev)
  }

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[420px] flex-col gap-3 sm:h-[calc(100dvh-8.75rem)] lg:-m-3 lg:h-[calc(100vh-8.75rem)] lg:min-h-[500px]">
      {/* Workspace Shell: 3-Pane AI Interface */}
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-[18px] border border-[#DCCFFF]/70 bg-white shadow-[0_14px_34px_rgba(23,33,61,0.05),0_4px_18px_rgba(220,207,255,0.22)]">
        {/* Left Sidebar — Conversation History */}
        <ConversationHistorySidebar
          conversations={conversations}
          activeConversationId={activeConversation?.id ?? null}
          searchQuery={historySearch}
          todayIso={todayIso}
          projects={projects}
          onSearchChange={setHistorySearch}
          onNewChat={() =>
            onCreateConversation(activeConversation?.selectedProjectId ?? 'ALL')
          }
          onSelectConversation={onSelectConversation}
          onRenameConversation={onRenameConversation}
          onRequestDeleteConversation={(conv) => setDeleteConvTarget(conv)}
          mobileOpen={mobileHistoryOpen}
          onCloseMobile={() => setMobileHistoryOpen(false)}
        />

        {/* Center — Chat Workspace */}
        <section className="ai-chat-aurora flex min-w-0 flex-1 flex-col">
          {/* Top Bar inside Chat Workspace */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#DCCFFF]/55 bg-white/82 px-3.5 py-2.5 backdrop-blur-md sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(true)}
                aria-label="Open conversation history"
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCCFFF]/75 bg-[#F4F0FF] px-2.5 text-xs font-medium text-[#17213D] hover:border-[#215DE9]/50 lg:hidden"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Chats</span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    title={activeConversation?.title ?? 'AI Assistant'}
                    className="truncate text-xs font-semibold text-[#17213D] sm:text-sm"
                  >
                    {activeConversation?.title ?? 'AI Assistant'}
                  </h2>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#DCCFFF] bg-[#EDE7FF]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#4338CA]">
                    <Sparkles className="h-2.5 w-2.5 text-[#215DE9]" />
                    <span>AI Preview · Demo Mode</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  dispatchDemoTurn('Summarize my construction project.', true)
                }
                disabled={isGenerating}
                title="Preview assistant error and retry recovery UI"
                className="hidden cursor-pointer items-center gap-1 rounded-lg border border-[#DCCFFF]/70 bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-[#667085] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-45 sm:inline-flex"
              >
                <AlertTriangle className="h-3 w-3" />
                <span>Test Error</span>
              </button>

              <button
                type="button"
                onClick={() => setContextDrawerOpen(true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCCFFF]/75 bg-[#EAF2FF] px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#DCEAFF] xl:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Context ({validSelectedDocIds.length})</span>
              </button>

              <button
                type="button"
                onClick={toggleDesktopContext}
                aria-expanded={!desktopContextCollapsed}
                className={`hidden cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors xl:inline-flex ${
                  desktopContextCollapsed
                    ? 'border-[#AFC5FF] bg-[#EAF2FF] text-[#215DE9] hover:bg-[#DCEAFF]'
                    : 'border-[#DCCFFF]/80 bg-white/90 text-[#17213D] hover:border-[#AFC5FF] hover:bg-[#EAF2FF]/60'
                }`}
              >
                <PanelRightOpen className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>
                  {desktopContextCollapsed
                    ? `Show Context (${validSelectedDocIds.length})`
                    : `Context (${validSelectedDocIds.length})`}
                </span>
              </button>
            </div>
          </header>

          {/* Demo Mode Transparency Strip */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#DCCFFF]/45 bg-[#EAF2FF]/70 px-3.5 py-1.5 text-[11px] text-[#667085] backdrop-blur-sm sm:px-5">
            <span className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
              <span>
                Frontend Demo Mode uses canonical module records with illustrative citations. Real document-grounded LLM & RAG answers require future Django backend integration.
              </span>
            </span>
          </div>

          {missingSourceNotice && (
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#FECE0A]/60 bg-[#FECE0A]/20 px-3.5 py-1.5 text-[11px] text-amber-950 sm:px-4">
              <span>{missingSourceNotice}</span>
              <button
                type="button"
                onClick={() => setMissingSourceNotice(null)}
                className="cursor-pointer font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Scrollable Message Area */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-7">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center py-4 text-center sm:py-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DCCFFF] bg-gradient-to-br from-white via-[#EAF2FF] to-[#EDE7FF] text-[#215DE9] shadow-[0_8px_22px_rgba(33,93,233,0.12)]">
                  <Sparkles className="h-6 w-6" />
                </span>

                <h1 className="mt-4 text-lg font-semibold tracking-tight text-[#17213D] sm:text-2xl">
                  Your Construction Project Assistant
                </h1>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#667085] sm:text-sm">
                  Ask questions about construction projects, technical documents,
                  safety requirements, budgets and project activities.
                </p>

                {activeProject && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#AFC5FF]/75 bg-white/85 px-3.5 py-1 text-xs font-medium text-[#215DE9] shadow-xs backdrop-blur-sm">
                    <span>Scoped to {activeProject.name}</span>
                    <span>·</span>
                    <span>{validSelectedDocIds.length} doc(s) selected</span>
                  </div>
                )}

                <div className="mt-6 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  {SUGGESTED_QUESTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => dispatchDemoTurn(item.question)}
                      className="ai-assistant-card group flex cursor-pointer items-start justify-between gap-2.5 rounded-[14px] p-4 text-left transition-all hover:border-[#215DE9]/45 hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#215DE9]">
                          {item.shortLabel}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#17213D] group-hover:text-[#215DE9]">
                          {item.question}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug text-[#667085]">
                          {item.description}
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:text-[#215DE9]" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full space-y-5">
                {activeConversation.messages.map((message) => (
                  <ChatMessageItem
                    key={message.id}
                    message={message}
                    onOpenSource={handleOpenSourceDocument}
                    onRegenerate={handleRegenerateMessage}
                    onRetry={handleRetryAssistantMessage}
                    onFeedback={handleMessageFeedback}
                    onQuickPrompt={(prompt) => dispatchDemoTurn(prompt)}
                    onOpenContextPanel={openContextControl}
                    onNavigateDocuments={onNavigateDocuments}
                    disableRegenerate={isGenerating}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Persistent Bottom Composer */}
          <ChatComposer
            value={composerValue}
            onChange={setComposerValue}
            onSubmit={() => dispatchDemoTurn(composerValue)}
            isSending={isGenerating}
            projectLabel={
              activeProject
                ? `${activeProject.id} · ${activeProject.name}`
                : 'All Projects'
            }
            selectedDocumentsCount={validSelectedDocIds.length}
            onOpenContextPanel={openContextControl}
          />
        </section>

        {/* Right Sidebar — Project & Document Context */}
        <ProjectContextPanel
          projects={projects}
          documents={documents}
          selectedProjectId={activeConversation?.selectedProjectId ?? 'ALL'}
          selectedDocumentIds={validSelectedDocIds}
          onChangeProject={handleChangeProjectContext}
          onToggleDocument={handleToggleDocument}
          onSelectAllReady={handleSelectAllScopeDocs}
          onClearDocuments={handleClearScopeDocs}
          onOpenDocumentDetails={handleOpenSourceDocument}
          onNavigateDocuments={onNavigateDocuments}
          isDesktopCollapsed={desktopContextCollapsed}
          onToggleDesktopCollapse={() =>
            setDesktopContextCollapsed((prev) => !prev)
          }
          drawerOpen={contextDrawerOpen}
          onCloseDrawer={() => setContextDrawerOpen(false)}
        />
      </div>

      {/* Confirmation & Canonical Document Preview Modals */}
      <AssistantConfirmModal
        conversation={deleteConvTarget}
        onCancel={() => setDeleteConvTarget(null)}
        onConfirm={() => {
          if (deleteConvTarget) {
            onDeleteConversation(deleteConvTarget.id)
          }
          setDeleteConvTarget(null)
        }}
      />

      <DocumentDetailsModal
        document={inspectedDocument}
        projects={projects}
        tasks={tasks}
        teamMembers={teamMembers}
        onClose={() => setInspectedDocId(null)}
        onEditMetadata={(target) => setMetadataDocTarget(target)}
        onUploadNewVersion={(target) => setVersionDocTarget(target)}
        onRequestDelete={(target) => setDeleteDocTarget(target)}
        onOpenProjectDetails={onOpenProjectDetails}
      />

      <DocumentMetadataModal
        document={metadataDocTarget}
        projects={projects}
        tasks={tasks}
        onClose={() => setMetadataDocTarget(null)}
        onSubmit={(docId, values) => {
          onEditDocumentMetadata(docId, values)
          setMetadataDocTarget(null)
        }}
      />

      <DocumentVersionModal
        document={versionDocTarget}
        teamMembers={teamMembers}
        onClose={() => setVersionDocTarget(null)}
        onSubmit={(docId, values) => {
          onUploadNewDocumentVersion(docId, values)
          setVersionDocTarget(null)
        }}
      />

      <DocumentConfirmModal
        document={deleteDocTarget}
        onCancel={() => setDeleteDocTarget(null)}
        onConfirm={() => {
          if (deleteDocTarget) {
            if (inspectedDocId === deleteDocTarget.id) setInspectedDocId(null)
            if (metadataDocTarget?.id === deleteDocTarget.id) {
              setMetadataDocTarget(null)
            }
            if (versionDocTarget?.id === deleteDocTarget.id) {
              setVersionDocTarget(null)
            }
            onDeleteDocument(deleteDocTarget.id)
          }
          setDeleteDocTarget(null)
        }}
      />
    </div>
  )
}

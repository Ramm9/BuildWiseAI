import {
  Building2,
  CheckSquare,
  Clock,
  Eye,
  FileText,
  FolderOpen,
  Info,
  PanelRightClose,
  Sparkles,
  Square,
  X,
} from 'lucide-react'
import { useMemo } from 'react'
import type { SelectedProjectContext } from '../../types/aiAssistant'
import type { ProjectDocument } from '../../types/document'
import type { Project } from '../../types/project'
import { DocumentFileIcon } from '../documents/DocumentFileIcon'
import {
  CATEGORY_BADGE_CLASS,
  FILE_TYPE_BADGE_CLASS,
  RAG_READINESS_META,
  getCurrentDocumentVersion,
} from '../documents/documentUtils'

interface ProjectContextPanelProps {
  projects: Project[]
  documents: ProjectDocument[]
  selectedProjectId: SelectedProjectContext
  selectedDocumentIds: string[]
  onChangeProject: (projectId: SelectedProjectContext) => void
  onToggleDocument: (documentId: string) => void
  onSelectAllReady: () => void
  onClearDocuments: () => void
  onOpenDocumentDetails: (documentId: string) => void
  onNavigateDocuments: () => void
  isDesktopCollapsed: boolean
  onToggleDesktopCollapse: () => void
  drawerOpen: boolean
  onCloseDrawer: () => void
}

export function ProjectContextPanel({
  projects,
  documents,
  selectedProjectId,
  selectedDocumentIds,
  onChangeProject,
  onToggleDocument,
  onSelectAllReady,
  onClearDocuments,
  onOpenDocumentDetails,
  onNavigateDocuments,
  isDesktopCollapsed,
  onToggleDesktopCollapse,
  drawerOpen,
  onCloseDrawer,
}: ProjectContextPanelProps) {
  const activeProjects = useMemo(
    () => projects.filter((item) => !item.archived),
    [projects],
  )

  const selectedProject = useMemo(
    () =>
      selectedProjectId === 'ALL'
        ? null
        : projects.find((item) => item.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  )

  const scopedDocuments = useMemo(() => {
    if (selectedProjectId === 'ALL') return documents
    return documents.filter((doc) => doc.projectId === selectedProjectId)
  }, [documents, selectedProjectId])

  const selectedDocuments = useMemo(
    () =>
      scopedDocuments.filter((doc) => selectedDocumentIds.includes(doc.id)),
    [scopedDocuments, selectedDocumentIds],
  )

  const selectedCategories = useMemo(
    () => Array.from(new Set(selectedDocuments.map((doc) => doc.category))),
    [selectedDocuments],
  )

  const readySelectedCount = selectedDocuments.filter(
    (doc) => doc.ragProcessingStatus === 'Ready for Ingestion',
  ).length
  const pendingSelectedCount = selectedDocuments.length - readySelectedCount

  const renderContextBody = (isDrawer: boolean) => (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E7ECF3] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#215DE9]" />
          <span className="text-xs font-semibold text-[#18213B]">
            Project Context
          </span>
        </div>

        {isDrawer ? (
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close project context panel"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleDesktopCollapse}
            title="Collapse Project Context panel"
            aria-label="Collapse Project Context panel"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <PanelRightClose className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Scrollable Context Controls */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {/* Project Selection */}
        <div>
          <label
            htmlFor={isDrawer ? 'ai-ctx-project-drawer' : 'ai-ctx-project'}
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Project Selection
          </label>
          <select
            id={isDrawer ? 'ai-ctx-project-drawer' : 'ai-ctx-project'}
            value={selectedProjectId}
            onChange={(e) => onChangeProject(e.target.value)}
            className="bw-input h-9 w-full px-2.5 py-1 text-xs font-medium text-[#18213B]"
          >
            <option value="ALL">All Projects ({activeProjects.length})</option>
            {activeProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.id} — {project.name}
              </option>
            ))}
          </select>
        </div>

        {/* Context Summary */}
        <section className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            Context Summary
          </p>

          <div className="mt-2 space-y-2 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B]">Selected Project</span>
              <span className="max-w-[140px] truncate font-semibold text-[#18213B]">
                {selectedProject ? selectedProject.name : 'All Projects'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B]">Selected Docs</span>
              <span className="font-semibold text-[#215DE9]">
                {selectedDocuments.length} of {scopedDocuments.length}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2">
              <span className="shrink-0 text-[#64748B]">Categories</span>
              <span className="text-right font-medium text-[#18213B]">
                {selectedCategories.length > 0
                  ? `${selectedCategories.length} active`
                  : 'None selected'}
              </span>
            </div>
            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {selectedCategories.map((cat) => (
                  <span
                    key={cat}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${CATEGORY_BADGE_CLASS[cat]}`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2.5 rounded-lg border border-[#AFC5FF]/50 bg-white px-2.5 py-2 text-[10px] leading-relaxed text-[#64748B]">
            <div className="flex items-center gap-1.5 font-semibold text-[#18213B]">
              <Info className="h-3 w-3 shrink-0 text-[#215DE9]" />
              <span>Backend Indexing: Pending Integration</span>
            </div>
            <p className="mt-0.5">
              {selectedDocuments.length > 0
                ? `${readySelectedCount} prepared locally, ${pendingSelectedCount} awaiting upload/indexing. Documents are not searchable by an LLM until Django + RAG backend connects.`
                : 'Selecting documents prepares intended scope for future RAG queries.'}
            </p>
          </div>
        </section>

        {/* Document Selection */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              Document Context ({scopedDocuments.length})
            </span>
            {scopedDocuments.length > 0 && (
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={onSelectAllReady}
                  className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                >
                  Select all
                </button>
                <span className="text-[#CBD5E1]">|</span>
                <button
                  type="button"
                  onClick={onClearDocuments}
                  className="cursor-pointer font-medium text-[#64748B] hover:text-[#18213B]"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {scopedDocuments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E7ECF3] bg-[#FAFBFD] px-3 py-5 text-center">
              <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
                <FolderOpen className="h-4 w-4" />
              </span>
              <p className="mt-2 text-xs font-semibold text-[#18213B]">
                No documents available
              </p>
              <p className="mt-1 text-[11px] text-[#64748B]">
                {selectedProject
                  ? `No documents are registered for ${selectedProject.name} yet.`
                  : 'Upload documents in the Documents library to prepare future RAG context.'}
              </p>
              <button
                type="button"
                onClick={onNavigateDocuments}
                className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#215DE9]"
              >
                <FileText className="h-3 w-3" />
                <span>Open Documents</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {scopedDocuments.map((doc) => {
                const isSelected = selectedDocumentIds.includes(doc.id)
                const currentVer = getCurrentDocumentVersion(doc)
                const ragMeta = RAG_READINESS_META[doc.ragProcessingStatus]

                return (
                  <div
                    key={doc.id}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isSelected
                        ? 'border-[#AFC5FF] bg-[#F0F4FF]/65'
                        : 'border-[#E7ECF3] bg-white hover:bg-[#FAFBFD]'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={`Include ${doc.name} in future RAG context`}
                        onClick={() => onToggleDocument(doc.id)}
                        className="mt-0.5 shrink-0 cursor-pointer text-[#215DE9]"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 text-[#215DE9]" />
                        ) : (
                          <Square className="h-4 w-4 text-[#94A3B8]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleDocument(doc.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          <DocumentFileIcon
                            fileType={currentVer.fileType}
                            objectUrl={currentVer.objectUrl}
                            altText={doc.name}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              title={doc.name}
                              className="line-clamp-2 text-[11px] font-semibold leading-snug text-[#18213B]"
                            >
                              {doc.name}
                            </p>
                          </div>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-medium ${FILE_TYPE_BADGE_CLASS[currentVer.fileType]}`}
                          >
                            {currentVer.fileType}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-medium ${CATEGORY_BADGE_CLASS[doc.category]}`}
                          >
                            {doc.category}
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium ${ragMeta.badgeClass}`}
                          >
                            {doc.ragProcessingStatus === 'Ready for Ingestion' ? (
                              <Sparkles className="h-2.5 w-2.5 shrink-0" />
                            ) : (
                              <Clock className="h-2.5 w-2.5 shrink-0" />
                            )}
                            <span>{doc.ragProcessingStatus}</span>
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDocumentDetails(doc.id)}
                        title={`Inspect ${doc.name}`}
                        aria-label={`Inspect document details for ${doc.name}`}
                        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E7ECF3] bg-white text-[#64748B] hover:border-[#AFC5FF] hover:text-[#215DE9]"
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )

  return (
    <>
      <aside
        aria-label="Project and document context"
        aria-hidden={isDesktopCollapsed}
        className={`hidden shrink-0 overflow-hidden bg-white/95 transition-[width,opacity] duration-200 ease-out xl:block ${
          isDesktopCollapsed
            ? 'pointer-events-none invisible w-0 border-l-0 opacity-0'
            : 'visible w-[258px] border-l border-[#DCCFFF]/55 opacity-100'
        }`}
      >
        <div className="h-full w-[258px]">{renderContextBody(false)}</div>
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Project context panel drawer"
        >
          <div
            className="fixed inset-0 bg-[#17213D]/35"
            onClick={onCloseDrawer}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[320px] max-w-[90vw] overflow-hidden border-l border-[#DCCFFF]/60 bg-white shadow-2xl">
            {renderContextBody(true)}
          </aside>
        </div>
      )}
    </>
  )
}

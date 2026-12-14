import {
  Clock,
  FileStack,
  FolderOpen,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  Table2,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type {
  DocumentCategory,
  DocumentMetadataFormValues,
  NewDocumentVersionFormValues,
  ProjectDocument,
  SupportedDocumentType,
  UploadDocumentsBatchValues,
} from '../../types/document'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from './projectStatusStyles'
import { DocumentConfirmModal } from '../documents/DocumentConfirmModal'
import { DocumentDetailsModal } from '../documents/DocumentDetailsModal'
import { DocumentGridCard } from '../documents/DocumentGridCard'
import { DocumentMetadataModal } from '../documents/DocumentMetadataModal'
import { DocumentUploadModal } from '../documents/DocumentUploadModal'
import { DocumentVersionModal } from '../documents/DocumentVersionModal'
import { DocumentsTable } from '../documents/DocumentsTable'
import {
  ALL_DOCUMENT_CATEGORIES,
  ALL_SUPPORTED_DOCUMENT_TYPES,
  CATEGORY_BADGE_CLASS,
  getCurrentDocumentVersion,
} from '../documents/documentUtils'
import { addDaysIsoDate } from '../tasks/taskStatusStyles'

type ViewMode = 'grid' | 'table'
type SortOption = 'newest' | 'oldest' | 'name-asc'

interface ProjectDocumentsTabProps {
  project: Project
  allProjects: Project[]
  documents: ProjectDocument[]
  tasks: Task[]
  teamMembers: TeamMember[]
  todayIso: string
  onUploadDocuments: (values: UploadDocumentsBatchValues) => ProjectDocument[]
  onEditDocumentMetadata: (
    documentId: string,
    values: DocumentMetadataFormValues,
  ) => void
  onUploadNewVersion: (
    documentId: string,
    values: NewDocumentVersionFormValues,
  ) => void
  onDeleteDocument: (documentId: string) => void
}

export function ProjectDocumentsTab({
  project,
  allProjects,
  documents,
  tasks,
  teamMembers,
  todayIso,
  onUploadDocuments,
  onEditDocumentMetadata,
  onUploadNewVersion,
  onDeleteDocument,
}: ProjectDocumentsTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocumentCategory>(
    'All',
  )
  const [fileTypeFilter, setFileTypeFilter] = useState<
    'All' | SupportedDocumentType
  >('All')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null)
  const [metadataTarget, setMetadataTarget] = useState<ProjectDocument | null>(
    null,
  )
  const [versionTarget, setVersionTarget] = useState<ProjectDocument | null>(
    null,
  )
  const [deleteTarget, setDeleteTarget] = useState<ProjectDocument | null>(null)

  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<DocumentCategory, number>()
    for (const doc of documents) {
      counts.set(doc.category, (counts.get(doc.category) ?? 0) + 1)
    }
    return ALL_DOCUMENT_CATEGORIES.map((category) => ({
      category,
      count: counts.get(category) ?? 0,
    })).filter((entry) => entry.count > 0)
  }, [documents])

  const totalVersionsCount = useMemo(
    () => documents.reduce((sum, doc) => sum + doc.versions.length, 0),
    [documents],
  )

  const recentCutoff = addDaysIsoDate(todayIso, -14)
  const recentDocuments = useMemo(
    () =>
      [...documents]
        .filter(
          (doc) => getCurrentDocumentVersion(doc).uploadDate >= recentCutoff,
        )
        .sort((a, b) =>
          getCurrentDocumentVersion(b).uploadDate.localeCompare(
            getCurrentDocumentVersion(a).uploadDate,
          ),
        ),
    [documents, recentCutoff],
  )

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = documents.filter((doc) => {
      const currentVersion = getCurrentDocumentVersion(doc)
      if (categoryFilter !== 'All' && doc.category !== categoryFilter) {
        return false
      }
      if (
        fileTypeFilter !== 'All' &&
        currentVersion.fileType !== fileTypeFilter
      ) {
        return false
      }
      if (query) {
        const uploaderName =
          memberMap.get(currentVersion.uploadedById)?.name.toLowerCase() ?? ''
        const tagMatch = doc.tags.some((t) => t.toLowerCase().includes(query))
        const matches =
          doc.id.toLowerCase().includes(query) ||
          doc.name.toLowerCase().includes(query) ||
          currentVersion.fileName.toLowerCase().includes(query) ||
          uploaderName.includes(query) ||
          tagMatch
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      const verA = getCurrentDocumentVersion(a)
      const verB = getCurrentDocumentVersion(b)
      if (sortBy === 'oldest') {
        return (
          verA.uploadDate.localeCompare(verB.uploadDate) ||
          a.id.localeCompare(b.id)
        )
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name)
      }
      return (
        verB.uploadDate.localeCompare(verA.uploadDate) ||
        b.id.localeCompare(a.id)
      )
    })
  }, [documents, searchQuery, categoryFilter, fileTypeFilter, memberMap, sortBy])

  const selectedDocument = useMemo(
    () => documents.find((item) => item.id === selectedDocId) ?? null,
    [documents, selectedDocId],
  )

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'All' ||
    fileTypeFilter !== 'All' ||
    sortBy !== 'newest'

  const handleClearFilters = () => {
    setSearchQuery('')
    setCategoryFilter('All')
    setFileTypeFilter('All')
    setSortBy('newest')
  }

  return (
    <div role="tabpanel" className="space-y-4">
      {/* Header & Summary KPIs */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Project Documents
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Contracts, drawings, permits, bills, and inspection documents linked to{' '}
              {project.name} ({project.id}).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium"
          >
            <Plus className="h-4 w-4" />
            <span>Upload Document</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Project Documents
              </span>
              <FileStack className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {documents.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {totalVersionsCount} total version
              {totalVersionsCount === 1 ? '' : 's'} tracked
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Recently Uploaded
              </span>
              <Clock className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-emerald-700">
              {recentDocuments.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Added within the last 14 days
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Active Categories
              </span>
              <FolderOpen className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {categoryBreakdown.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {recentDocuments[0]
                ? `Latest ${formatDisplayDate(getCurrentDocumentVersion(recentDocuments[0]).uploadDate)}`
                : 'No recent uploads'}
            </p>
          </div>
        </div>

        {/* Category Breakdown Pills */}
        {categoryBreakdown.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#E7ECF3] pt-3">
            <span className="text-[11px] font-medium text-[#64748B]">
              Categories:
            </span>
            {categoryBreakdown.map(({ category, count }) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setCategoryFilter((prev) =>
                    prev === category ? 'All' : category,
                  )
                }
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-opacity ${
                  CATEGORY_BADGE_CLASS[category]
                } ${
                  categoryFilter === category
                    ? 'ring-2 ring-[#215DE9] ring-offset-1'
                    : 'hover:opacity-85'
                }`}
              >
                {category} ({count})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Project Document Listing */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#E7ECF3] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#18213B]">
              Document Repository ({filteredDocuments.length})
            </h3>
            <p className="text-[11px] text-[#64748B]">
              Synchronized live with the central Documents library
            </p>
          </div>

          <div
            className="inline-flex self-start rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-0.5 sm:self-auto"
            role="group"
            aria-label="Project documents view"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-[#215DE9] shadow-xs'
                  : 'text-[#64748B] hover:text-[#18213B]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-[#215DE9] shadow-xs'
                  : 'text-[#64748B] hover:text-[#18213B]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search project documents..."
                aria-label="Search project documents"
                className="bw-input h-9 w-full pl-9 pr-8 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | DocumentCategory)
                }
                aria-label="Filter by category"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Categories</option>
                {ALL_DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={fileTypeFilter}
                onChange={(e) =>
                  setFileTypeFilter(
                    e.target.value as 'All' | SupportedDocumentType,
                  )
                }
                aria-label="Filter by format"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Formats</option>
                {ALL_SUPPORTED_DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort project documents"
                  className="bw-input h-9 w-full px-2.5 py-1 text-xs"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="name-asc">Name A–Z</option>
                </select>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    title="Clear filters"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E7ECF3] bg-white px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {viewMode === 'grid' ? (
            filteredDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF] px-4 py-10 text-center">
                <FileStack className="h-7 w-7 text-[#215DE9]" />
                <p className="mt-2.5 text-sm font-semibold text-[#18213B]">
                  No documents match your filters
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="bw-btn-secondary mt-3 cursor-pointer px-3 py-1.5 text-xs font-medium"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredDocuments.map((doc) => {
                  const ver = getCurrentDocumentVersion(doc)
                  const uploaderName =
                    memberMap.get(ver.uploadedById)?.name ?? ver.uploadedById
                  return (
                    <DocumentGridCard
                      key={doc.id}
                      document={doc}
                      projectName={project.name}
                      uploaderName={uploaderName}
                      onViewDetails={(target) => setSelectedDocId(target.id)}
                      onEditMetadata={(target) => setMetadataTarget(target)}
                      onUploadNewVersion={(target) => setVersionTarget(target)}
                      onRequestDelete={(target) => setDeleteTarget(target)}
                    />
                  )
                })}
              </div>
            )
          ) : (
            <DocumentsTable
              documents={filteredDocuments}
              projects={allProjects}
              teamMembers={teamMembers}
              hideProjectColumn
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
              onViewDetails={(target) => setSelectedDocId(target.id)}
              onEditMetadata={(target) => setMetadataTarget(target)}
              onUploadNewVersion={(target) => setVersionTarget(target)}
              onRequestDelete={(target) => setDeleteTarget(target)}
            />
          )}
        </div>
      </section>

      {/* Project-Scoped Modals */}
      <DocumentUploadModal
        isOpen={uploadModalOpen}
        fixedProjectId={project.id}
        projects={allProjects}
        tasks={tasks}
        teamMembers={teamMembers}
        onClose={() => setUploadModalOpen(false)}
        onSubmit={(values) => {
          onUploadDocuments(values)
          setUploadModalOpen(false)
        }}
      />

      <DocumentDetailsModal
        document={selectedDocument}
        projects={allProjects}
        tasks={tasks}
        teamMembers={teamMembers}
        onClose={() => setSelectedDocId(null)}
        onEditMetadata={(target) => setMetadataTarget(target)}
        onUploadNewVersion={(target) => setVersionTarget(target)}
        onRequestDelete={(target) => setDeleteTarget(target)}
      />

      <DocumentMetadataModal
        document={metadataTarget}
        projects={allProjects}
        tasks={tasks}
        onClose={() => setMetadataTarget(null)}
        onSubmit={(docId, values) => {
          onEditDocumentMetadata(docId, values)
          setMetadataTarget(null)
        }}
      />

      <DocumentVersionModal
        document={versionTarget}
        teamMembers={teamMembers}
        onClose={() => setVersionTarget(null)}
        onSubmit={(docId, values) => {
          onUploadNewVersion(docId, values)
          setVersionTarget(null)
        }}
      />

      <DocumentConfirmModal
        document={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (selectedDocId === deleteTarget.id) setSelectedDocId(null)
            if (metadataTarget?.id === deleteTarget.id) setMetadataTarget(null)
            if (versionTarget?.id === deleteTarget.id) setVersionTarget(null)
            onDeleteDocument(deleteTarget.id)
          }
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

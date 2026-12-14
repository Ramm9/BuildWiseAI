import {
  Building2,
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
import { DocumentConfirmModal } from '../components/documents/DocumentConfirmModal'
import { DocumentDetailsModal } from '../components/documents/DocumentDetailsModal'
import { DocumentGridCard } from '../components/documents/DocumentGridCard'
import { DocumentMetadataModal } from '../components/documents/DocumentMetadataModal'
import { DocumentUploadModal } from '../components/documents/DocumentUploadModal'
import { DocumentVersionModal } from '../components/documents/DocumentVersionModal'
import { DocumentsTable } from '../components/documents/DocumentsTable'
import {
  ALL_DOCUMENT_CATEGORIES,
  ALL_SUPPORTED_DOCUMENT_TYPES,
  CATEGORY_BADGE_CLASS,
  calculateDocumentsKpis,
  getCurrentDocumentVersion,
} from '../components/documents/documentUtils'
import type {
  DocumentCategory,
  DocumentMetadataFormValues,
  NewDocumentVersionFormValues,
  ProjectDocument,
  SupportedDocumentType,
  UploadDocumentsBatchValues,
} from '../types/document'
import type { Project } from '../types/project'
import type { Task } from '../types/task'
import type { TeamMember } from '../types/team'

type DocumentViewMode = 'grid' | 'table'
type DocumentSortOption = 'newest' | 'oldest' | 'name-asc' | 'name-desc'

interface DocumentsPageProps {
  documents: ProjectDocument[]
  projects: Project[]
  tasks: Task[]
  teamMembers: TeamMember[]
  todayIso: string
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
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

export function DocumentsPage({
  documents,
  projects,
  tasks,
  teamMembers,
  todayIso,
  globalSearchQuery,
  onOpenProjectDetails,
  onUploadDocuments,
  onEditDocumentMetadata,
  onUploadNewVersion,
  onDeleteDocument,
}: DocumentsPageProps) {
  const [viewMode, setViewMode] = useState<DocumentViewMode>('grid')
  const [localSearch, setLocalSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocumentCategory>(
    'All',
  )
  const [fileTypeFilter, setFileTypeFilter] = useState<
    'All' | SupportedDocumentType
  >('All')
  const [uploaderFilter, setUploaderFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState<DocumentSortOption>('newest')

  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null)
  const [metadataTarget, setMetadataTarget] = useState<ProjectDocument | null>(
    null,
  )
  const [versionTarget, setVersionTarget] = useState<ProjectDocument | null>(
    null,
  )
  const [deleteTarget, setDeleteTarget] = useState<ProjectDocument | null>(null)

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const kpis = useMemo(
    () => calculateDocumentsKpis(documents, projects, todayIso),
    [documents, projects, todayIso],
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<DocumentCategory, number>()
    for (const cat of ALL_DOCUMENT_CATEGORIES) counts.set(cat, 0)
    for (const doc of documents) {
      counts.set(doc.category, (counts.get(doc.category) ?? 0) + 1)
    }
    return counts
  }, [documents])

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredDocuments = useMemo(() => {
    const list = documents.filter((doc) => {
      const currentVersion = getCurrentDocumentVersion(doc)
      if (projectFilter !== 'All' && doc.projectId !== projectFilter) {
        return false
      }
      if (categoryFilter !== 'All' && doc.category !== categoryFilter) {
        return false
      }
      if (
        fileTypeFilter !== 'All' &&
        currentVersion.fileType !== fileTypeFilter
      ) {
        return false
      }
      if (
        uploaderFilter !== 'All' &&
        currentVersion.uploadedById !== uploaderFilter
      ) {
        return false
      }
      if (dateFrom && currentVersion.uploadDate < dateFrom) return false
      if (dateTo && currentVersion.uploadDate > dateTo) return false

      if (combinedSearch) {
        const projectName =
          projectMap.get(doc.projectId)?.name.toLowerCase() ?? ''
        const uploaderName =
          memberMap.get(currentVersion.uploadedById)?.name.toLowerCase() ?? ''
        const tagMatch = doc.tags.some((t) =>
          t.toLowerCase().includes(combinedSearch),
        )
        const matches =
          doc.id.toLowerCase().includes(combinedSearch) ||
          doc.name.toLowerCase().includes(combinedSearch) ||
          currentVersion.fileName.toLowerCase().includes(combinedSearch) ||
          projectName.includes(combinedSearch) ||
          uploaderName.includes(combinedSearch) ||
          tagMatch
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      const verA = getCurrentDocumentVersion(a)
      const verB = getCurrentDocumentVersion(b)
      switch (sortBy) {
        case 'oldest':
          return (
            verA.uploadDate.localeCompare(verB.uploadDate) ||
            a.id.localeCompare(b.id)
          )
        case 'name-asc':
          return a.name.localeCompare(b.name)
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'newest':
        default:
          return (
            verB.uploadDate.localeCompare(verA.uploadDate) ||
            b.id.localeCompare(a.id)
          )
      }
    })
  }, [
    documents,
    projectFilter,
    categoryFilter,
    fileTypeFilter,
    uploaderFilter,
    dateFrom,
    dateTo,
    combinedSearch,
    projectMap,
    memberMap,
    sortBy,
  ])

  const selectedDocument = useMemo(
    () => documents.find((item) => item.id === selectedDocId) ?? null,
    [documents, selectedDocId],
  )

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    projectFilter !== 'All' ||
    categoryFilter !== 'All' ||
    fileTypeFilter !== 'All' ||
    uploaderFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortBy !== 'newest'

  const handleClearFilters = () => {
    setLocalSearch('')
    setProjectFilter('All')
    setCategoryFilter('All')
    setFileTypeFilter('All')
    setUploaderFilter('All')
    setDateFrom('')
    setDateTo('')
    setSortBy('newest')
  }

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-[#64748B] sm:text-sm">
          Organize, manage and access all your construction project documents in one place.
        </p>

        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="surface-card bg-gradient-to-br from-white via-[#F7F9FF] to-[#EEF2FF]/70 p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Total Documents
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <FileStack className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.totalDocuments}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.totalVersions} total document version
            {kpis.totalVersions === 1 ? '' : 's'} tracked
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Project Documents
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.projectDocuments}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Linked across {kpis.projectsCovered} project
            {kpis.projectsCovered === 1 ? '' : 's'}
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Recently Uploaded
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-800">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-emerald-700">
            {kpis.recentlyUploaded}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Updated within the last 14 days
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Document Categories
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <FolderOpen className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.populatedCategories}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            of {kpis.totalCategoriesSupported} supported categories active
          </p>
        </article>
      </section>

      {/* Category Summary Cards */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#18213B]">
              Document Categories
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Filter the central document repository by construction discipline
            </p>
          </div>
          {categoryFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className="cursor-pointer rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1 text-[11px] font-medium text-[#215DE9] hover:border-[#AFC5FF]"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_DOCUMENT_CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0
            const active = categoryFilter === category
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setCategoryFilter((prev) =>
                    prev === category ? 'All' : category,
                  )
                }
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[#215DE9] bg-[#F0F4FF]'
                    : 'border-[#E7ECF3] bg-white hover:bg-[#F7F9FF]'
                }`}
              >
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE_CLASS[category]}`}
                >
                  {category}
                </span>
                <span className="text-xs font-semibold text-[#18213B]">
                  {count} file{count === 1 ? '' : 's'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Library Listing & Filters */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#E7ECF3] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Document Library ({filteredDocuments.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Switch between grid cards and tabular directory with version tracking and preview.
            </p>
          </div>

          <div
            className="inline-flex self-start rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-0.5 lg:self-auto"
            role="group"
            aria-label="Document library view mode"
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
              <span>Grid View</span>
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
              <span>Table View</span>
            </button>
          </div>
        </div>

        {/* Search & Combined Filters */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search documents..."
                aria-label="Search documents"
                className="bw-input h-9 w-full pl-9 pr-8 text-xs"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-2">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Projects</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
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
                aria-label="Filter by file type"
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
              <select
                value={uploaderFilter}
                onChange={(e) => setUploaderFilter(e.target.value)}
                aria-label="Filter by uploader"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Uploaders</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#64748B]">Upload date:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Filter upload date from"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              />
              <span className="text-[#64748B]">to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Filter upload date to"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              />

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as DocumentSortOption)
                }
                aria-label="Sort documents"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="name-asc">Sort: Name (A–Z)</option>
                <option value="name-desc">Sort: Name (Z–A)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-8 cursor-pointer items-center gap-1 self-start rounded-xl px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Document Grid or Table */}
        <div className="mt-4">
          {viewMode === 'grid' ? (
            filteredDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF] px-4 py-12 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
                  <FileStack className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[#18213B]">
                  No documents match your filters
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#64748B]">
                  Try adjusting your search query, project, category, file type, or upload dates.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredDocuments.map((doc) => {
                  const ver = getCurrentDocumentVersion(doc)
                  const projectName =
                    projectMap.get(doc.projectId)?.name ?? doc.projectId
                  const uploaderName =
                    memberMap.get(ver.uploadedById)?.name ?? ver.uploadedById
                  return (
                    <DocumentGridCard
                      key={doc.id}
                      document={doc}
                      projectName={projectName}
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
              projects={projects}
              teamMembers={teamMembers}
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

      {/* Modals */}
      <DocumentUploadModal
        isOpen={uploadModalOpen}
        projects={projects}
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
        projects={projects}
        tasks={tasks}
        teamMembers={teamMembers}
        onClose={() => setSelectedDocId(null)}
        onEditMetadata={(target) => setMetadataTarget(target)}
        onUploadNewVersion={(target) => setVersionTarget(target)}
        onRequestDelete={(target) => setDeleteTarget(target)}
        onOpenProjectDetails={onOpenProjectDetails}
      />

      <DocumentMetadataModal
        document={metadataTarget}
        projects={projects}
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

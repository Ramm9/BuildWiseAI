import {
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ProjectDocument } from '../../types/document'
import type { Project } from '../../types/project'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import { getStickyRowSurface } from '../shared/tableStickyStyles'
import { DocumentFileIcon } from './DocumentFileIcon'
import {
  CATEGORY_BADGE_CLASS,
  FILE_TYPE_BADGE_CLASS,
  formatDocumentSize,
  getCurrentDocumentVersion,
  triggerVersionDownload,
} from './documentUtils'

interface DocumentsTableProps {
  documents: ProjectDocument[]
  projects: Project[]
  teamMembers: TeamMember[]
  hideProjectColumn?: boolean
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onViewDetails: (doc: ProjectDocument) => void
  onEditMetadata: (doc: ProjectDocument) => void
  onUploadNewVersion: (doc: ProjectDocument) => void
  onRequestDelete: (doc: ProjectDocument) => void
}

export function DocumentsTable({
  documents,
  projects,
  teamMembers,
  hideProjectColumn = false,
  hasActiveFilters = false,
  onClearFilters,
  onViewDetails,
  onEditMetadata,
  onUploadNewVersion,
  onRequestDelete,
}: DocumentsTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null)
    }
    window.document.addEventListener('mousedown', handleClickOutside)
    window.document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.document.removeEventListener('mousedown', handleClickOutside)
      window.document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  return (
    <div ref={containerRef} className="overflow-x-auto pb-1">
      <table
        className={`w-full ${hideProjectColumn ? 'min-w-[1095px]' : 'min-w-[1275px]'} border-separate border-spacing-0 text-left`}
      >
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
            <th className="w-[230px] min-w-[220px] max-w-[240px] whitespace-nowrap py-2.5 pl-3 pr-3 sm:sticky sm:left-0 sm:z-20 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.06)] lg:border-r-0 lg:shadow-none">
              Document Name
            </th>
            <th className="w-[100px] min-w-[100px] max-w-[100px] whitespace-nowrap px-3 py-2.5 lg:sticky lg:left-[230px] lg:z-20 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]">
              Document ID
            </th>
            {!hideProjectColumn && (
              <th className="w-[180px] min-w-[180px] whitespace-nowrap px-3 py-2.5">
                Project
              </th>
            )}
            <th className="w-[170px] min-w-[170px] whitespace-nowrap px-3 py-2.5">
              Category
            </th>
            <th className="w-[92px] min-w-[92px] whitespace-nowrap px-3 py-2.5">
              File Type
            </th>
            <th className="w-[155px] min-w-[155px] whitespace-nowrap px-3 py-2.5">
              Uploaded By
            </th>
            <th className="w-[115px] min-w-[115px] whitespace-nowrap px-3 py-2.5">
              Upload Date
            </th>
            <th className="w-[95px] min-w-[95px] whitespace-nowrap px-3 py-2.5">
              File Size
            </th>
            <th className="w-[84px] min-w-[84px] whitespace-nowrap px-3 py-2.5">
              Version
            </th>
            <th className="w-[74px] min-w-[74px] whitespace-nowrap py-2.5 pl-2 pr-3 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
          {documents.length === 0 ? (
            <tr>
              <td
                colSpan={hideProjectColumn ? 9 : 10}
                className="py-12 text-center"
              >
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
                    <FileText className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-[#18213B]">
                    No documents match your filters
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Adjust or reset your active search and filters to inspect stored records.'
                      : 'Upload project contracts, drawings, safety SOPs, or reports to populate the library.'}
                  </p>
                  {hasActiveFilters && onClearFilters && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="bw-btn-secondary mt-1 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear Filters</span>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            documents.map((doc, index) => {
              const currentVersion = getCurrentDocumentVersion(doc)
              const project = projectMap.get(doc.projectId)
              const uploader = memberMap.get(currentVersion.uploadedById)
              const isMenuOpen = openMenuId === doc.id
              const openUpward =
                documents.length >= 3 && index >= documents.length - 2
              const surface = getStickyRowSurface('default')

              return (
                <tr
                  key={doc.id}
                  className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                >
                  <td
                    className={`w-[230px] min-w-[220px] max-w-[240px] py-3 pl-3 pr-3 sm:sticky sm:left-0 sm:z-10 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.06)] lg:border-r-0 lg:shadow-none ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(doc)}
                      className="group flex w-full min-w-0 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <DocumentFileIcon
                        fileType={currentVersion.fileType}
                        objectUrl={currentVersion.objectUrl}
                        altText={doc.name}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          title={doc.name}
                          className="line-clamp-2 font-semibold leading-snug text-[#18213B] group-hover:text-[#215DE9]"
                        >
                          {doc.name}
                        </span>
                        <span
                          title={currentVersion.fileName}
                          className="block truncate text-[10px] text-[#64748B]"
                        >
                          {currentVersion.fileName}
                        </span>
                      </div>
                    </button>
                  </td>

                  <td
                    className={`w-[100px] min-w-[100px] max-w-[100px] whitespace-nowrap px-3 py-3 lg:sticky lg:left-[230px] lg:z-10 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)] ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(doc)}
                      className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                    >
                      {doc.id}
                    </button>
                  </td>

                  {!hideProjectColumn && (
                    <td className="w-[180px] min-w-[180px] whitespace-nowrap px-3 py-3 font-medium text-[#18213B]">
                      <span className="block max-w-[165px] truncate">
                        {project?.name ?? doc.projectId}
                      </span>
                    </td>
                  )}

                  <td className="w-[170px] min-w-[170px] whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE_CLASS[doc.category]}`}
                    >
                      {doc.category}
                    </span>
                  </td>

                  <td className="w-[92px] min-w-[92px] whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${FILE_TYPE_BADGE_CLASS[currentVersion.fileType]}`}
                    >
                      {currentVersion.fileType}
                    </span>
                  </td>

                  <td className="w-[155px] min-w-[155px] whitespace-nowrap px-3 py-3 text-[#64748B]">
                    {uploader?.name ?? currentVersion.uploadedById}
                  </td>

                  <td className="w-[115px] min-w-[115px] whitespace-nowrap px-3 py-3 text-[#64748B]">
                    {formatDisplayDate(currentVersion.uploadDate)}
                  </td>

                  <td className="w-[95px] min-w-[95px] whitespace-nowrap px-3 py-3 font-medium text-[#18213B]">
                    {formatDocumentSize(currentVersion.fileSizeBytes)}
                  </td>

                  <td className="w-[84px] min-w-[84px] whitespace-nowrap px-3 py-3">
                    <span className="inline-flex rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2 py-0.5 text-[11px] font-semibold text-[#18213B]">
                      v{doc.currentVersion}
                    </span>
                  </td>

                  <td
                    className={`relative w-[74px] min-w-[74px] whitespace-nowrap py-3 pl-2 pr-3 text-right ${
                      isMenuOpen ? 'z-30' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === doc.id ? null : doc.id))
                      }
                      aria-label={`Actions for ${doc.name}`}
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
                            setOpenMenuId(null)
                            onViewDetails(doc)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View & Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            triggerVersionDownload(currentVersion)
                          }}
                          disabled={!currentVersion.objectUrl}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>
                            {currentVersion.objectUrl
                              ? 'Download'
                              : 'No Local File'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onEditMetadata(doc)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit Metadata</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onUploadNewVersion(doc)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload New Version</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onRequestDelete(doc)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Document</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

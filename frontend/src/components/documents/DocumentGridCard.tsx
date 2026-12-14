import {
  Building2,
  Calendar,
  Download,
  Eye,
  History,
  MoreHorizontal,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ProjectDocument } from '../../types/document'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import { DocumentFileIcon } from './DocumentFileIcon'
import {
  CATEGORY_BADGE_CLASS,
  FILE_TYPE_BADGE_CLASS,
  formatDocumentSize,
  getCurrentDocumentVersion,
  triggerVersionDownload,
} from './documentUtils'

interface DocumentGridCardProps {
  document: ProjectDocument
  projectName: string
  uploaderName: string
  onViewDetails: (doc: ProjectDocument) => void
  onEditMetadata: (doc: ProjectDocument) => void
  onUploadNewVersion: (doc: ProjectDocument) => void
  onRequestDelete: (doc: ProjectDocument) => void
}

export function DocumentGridCard({
  document: doc,
  projectName,
  uploaderName,
  onViewDetails,
  onEditMetadata,
  onUploadNewVersion,
  onRequestDelete,
}: DocumentGridCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const currentVersion = getCurrentDocumentVersion(doc)

  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.document.addEventListener('mousedown', handleClickOutside)
    window.document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.document.removeEventListener('mousedown', handleClickOutside)
      window.document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <article className="surface-card flex h-full flex-col justify-between bg-white p-4 transition-shadow hover:shadow-md">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(doc)}
            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
          >
            <DocumentFileIcon
              fileType={currentVersion.fileType}
              objectUrl={currentVersion.objectUrl}
              altText={doc.name}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#215DE9]">
                  {doc.id}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${FILE_TYPE_BADGE_CLASS[currentVersion.fileType]}`}
                >
                  {currentVersion.fileType}
                </span>
              </div>
              <h3
                title={doc.name}
                className="mt-1 line-clamp-2 min-h-[2.25rem] text-sm font-semibold leading-snug text-[#18213B] hover:text-[#215DE9]"
              >
                {doc.name}
              </h3>
            </div>
          </button>

          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`Actions for ${doc.name}`}
              aria-expanded={menuOpen}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F0F4FF] hover:text-[#18213B]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="surface-card-elevated absolute right-0 top-8 z-30 w-48 rounded-[12px] p-1.5 text-left">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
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
                    setMenuOpen(false)
                    triggerVersionDownload(currentVersion)
                  }}
                  disabled={!currentVersion.objectUrl}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {currentVersion.objectUrl
                      ? 'Download Current'
                      : 'No Local File'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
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
                    setMenuOpen(false)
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
                    setMenuOpen(false)
                    onRequestDelete(doc)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Document</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category + Project + Meta */}
        <div className="mt-3 space-y-2 border-t border-[#E7ECF3] pt-3 text-xs">
          <div>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${CATEGORY_BADGE_CLASS[doc.category]}`}
            >
              {doc.category}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#18213B]">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <span className="truncate font-medium">{projectName}</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span className="truncate">By {uploaderName}</span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDisplayDate(currentVersion.uploadDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Size + Version */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E7ECF3] pt-2.5 text-[11px]">
        <span className="font-medium text-[#64748B]">
          {formatDocumentSize(currentVersion.fileSizeBytes)}
        </span>

        <button
          type="button"
          onClick={() => onViewDetails(doc)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1 font-semibold text-[#18213B] hover:border-[#AFC5FF] hover:text-[#215DE9]"
        >
          <History className="h-3 w-3 text-[#215DE9]" />
          <span>v{doc.currentVersion}</span>
        </button>
      </div>
    </article>
  )
}

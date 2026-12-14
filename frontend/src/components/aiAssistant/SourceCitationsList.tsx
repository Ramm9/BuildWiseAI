import { ExternalLink, FileText, Info, Sparkles } from 'lucide-react'
import type { SourceCitation } from '../../types/aiAssistant'
import { CATEGORY_BADGE_CLASS } from '../documents/documentUtils'

interface SourceCitationCardProps {
  citation: SourceCitation
  onOpenSource: (documentId: string) => void
}

export function SourceCitationCard({
  citation,
  onOpenSource,
}: SourceCitationCardProps) {
  const excerptText =
    citation.excerpt ||
    citation.illustrativeNote ||
    'Relevant passage extraction will populate once backend RAG indexing is connected.'

  return (
    <div className="rounded-xl border border-[#DCCFFF]/75 bg-white/85 p-3 shadow-xs transition-colors hover:border-[#215DE9]/50 hover:bg-white">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#215DE9]">
              <FileText className="h-3 w-3 shrink-0" />
              <span>{citation.documentId}</span>
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${CATEGORY_BADGE_CLASS[citation.category]}`}
            >
              {citation.category}
            </span>
            {typeof citation.pageNumber === 'number' ? (
              <span className="rounded-full border border-[#DCCFFF] bg-[#EDE7FF]/60 px-2 py-0.5 text-[10px] font-medium text-[#17213D]">
                Page {citation.pageNumber}
              </span>
            ) : (
              <span className="rounded-full border border-[#DCCFFF]/70 bg-[#F4F0FF] px-2 py-0.5 text-[10px] font-medium text-[#667085]">
                Page ref pending RAG index
              </span>
            )}
          </div>

          <p
            title={citation.documentName}
            className="line-clamp-2 text-xs font-semibold text-[#17213D]"
          >
            {citation.documentName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenSource(citation.documentId)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#AFC5FF]/80 bg-[#EAF2FF]/70 px-2.5 py-1 text-[11px] font-semibold text-[#215DE9] transition-colors hover:bg-[#EAF2FF]"
        >
          <span>Open Source</span>
          <ExternalLink className="h-3 w-3" />
        </button>
      </div>

      <p className="mt-2 rounded-lg border border-[#DCCFFF]/55 bg-[#F4F0FF]/65 px-3 py-2 text-[11px] leading-relaxed text-[#667085]">
        {excerptText}
      </p>
    </div>
  )
}

interface SourceCitationsListProps {
  citations: SourceCitation[]
  onOpenSource: (documentId: string) => void
}

export function SourceCitationsList({
  citations,
  onOpenSource,
}: SourceCitationsListProps) {
  if (citations.length === 0) return null
  const hasIllustrative = citations.some((c) => c.isIllustrative)

  return (
    <div className="mt-3.5 space-y-2 border-t border-[#DCCFFF]/55 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#667085]">
          <Sparkles className="h-3.5 w-3.5 text-[#215DE9]" />
          <span>Source Citations ({citations.length})</span>
        </span>
        {hasIllustrative && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#DCCFFF] bg-[#EDE7FF]/85 px-2.5 py-0.5 text-[10px] font-medium text-[#4338CA]">
            <Info className="h-3 w-3 shrink-0 text-[#215DE9]" />
            <span>Illustrative Preview · Retrieval Pending</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2">
        {citations.map((citation) => (
          <SourceCitationCard
            key={citation.id}
            citation={citation}
            onOpenSource={onOpenSource}
          />
        ))}
      </div>
    </div>
  )
}

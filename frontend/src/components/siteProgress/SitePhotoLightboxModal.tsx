import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SitePhoto } from '../../types/siteProgress'
import { formatFileSizeKb } from './siteProgressUtils'

interface SitePhotoLightboxModalProps {
  photos: SitePhoto[]
  initialIndex: number | null
  onClose: () => void
}

function LightboxBody({
  photos,
  initialIndex,
  onClose,
}: {
  photos: SitePhoto[]
  initialIndex: number
  onClose: () => void
}) {
  const [index, setIndex] = useState(
    Math.min(Math.max(initialIndex, 0), Math.max(photos.length - 1, 0)),
  )

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft' && photos.length > 1) {
        setIndex((prev) => (prev - 1 + photos.length) % photos.length)
      }
      if (event.key === 'ArrowRight' && photos.length > 1) {
        setIndex((prev) => (prev + 1) % photos.length)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, photos.length])

  const current = photos[index]
  if (!current) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#18213B]/80 p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Construction site photograph viewer"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[18px] bg-white"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug text-[#18213B]">
              {current.caption || current.fileName}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
              {current.fileName} · {current.uploadedAt} ·{' '}
              {formatFileSizeKb(current.sizeBytes)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {photos.length > 1 && (
              <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1 text-[11px] font-medium text-[#18213B]">
                {index + 1} / {photos.length}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photograph viewer"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center bg-[#18213B]/95 p-3 sm:p-5">
          <img
            src={current.url}
            alt={current.caption || current.fileName}
            className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + photos.length) % photos.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#18213B] shadow-md hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % photos.length)}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#18213B] shadow-md hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function SitePhotoLightboxModal({
  photos,
  initialIndex,
  onClose,
}: SitePhotoLightboxModalProps) {
  if (initialIndex === null || photos.length === 0) return null
  return (
    <LightboxBody
      key={`${initialIndex}-${photos.length}`}
      photos={photos}
      initialIndex={initialIndex}
      onClose={onClose}
    />
  )
}

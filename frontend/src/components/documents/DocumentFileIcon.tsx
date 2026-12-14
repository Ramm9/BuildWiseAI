import { File, FileImage, FileSpreadsheet, FileText } from 'lucide-react'
import type { SupportedDocumentType } from '../../types/document'
import { isImageDocumentType } from './documentUtils'

interface DocumentFileIconProps {
  fileType: SupportedDocumentType
  objectUrl?: string | null
  altText?: string
  size?: 'sm' | 'md' | 'lg'
}

const CONTAINER_SIZES = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-xl',
} as const

const ICON_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
} as const

export function DocumentFileIcon({
  fileType,
  objectUrl,
  altText = 'Document preview',
  size = 'md',
}: DocumentFileIconProps) {
  if (isImageDocumentType(fileType) && objectUrl) {
    return (
      <img
        src={objectUrl}
        alt={altText}
        className={`shrink-0 border border-[#E7ECF3] object-cover ${CONTAINER_SIZES[size]}`}
      />
    )
  }

  const badgeTone =
    fileType === 'PDF'
      ? 'bg-red-50 text-red-600 border border-red-200'
      : fileType === 'DOCX' || fileType === 'DOC'
        ? 'bg-[#F0F4FF] text-[#215DE9] border border-[#AFC5FF]/60'
        : isImageDocumentType(fileType)
          ? 'bg-[#63D2A1]/20 text-emerald-800 border border-[#63D2A1]/40'
          : 'bg-[#F7F9FF] text-[#64748B] border border-[#E7ECF3]'

  const Icon =
    fileType === 'PDF'
      ? FileText
      : fileType === 'DOCX' || fileType === 'DOC'
        ? FileSpreadsheet
        : isImageDocumentType(fileType)
          ? FileImage
          : File

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${badgeTone} ${CONTAINER_SIZES[size]}`}
    >
      <Icon className={ICON_SIZES[size]} />
    </span>
  )
}

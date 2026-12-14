import { useState } from 'react'

interface TeamAvatarProps {
  name: string
  initials: string
  avatarColor: string
  imageUrl?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES: Record<NonNullable<TeamAvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-base',
}

/**
 * Renders a member photograph when provided and valid, falling back cleanly
 * to a deterministic BuildWise AI initials badge if unavailable or on load error.
 */
export function TeamAvatar({
  name,
  initials,
  avatarColor,
  imageUrl,
  size = 'md',
  className = '',
}: TeamAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const trimmedUrl = imageUrl?.trim()
  const showImage = Boolean(trimmedUrl && failedUrl !== trimmedUrl)

  if (showImage && trimmedUrl) {
    return (
      <img
        src={trimmedUrl}
        alt={name}
        onError={() => setFailedUrl(trimmedUrl)}
        className={`shrink-0 rounded-full border border-[#E7ECF3] object-cover ${SIZE_CLASSES[size]} ${className}`}
      />
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${SIZE_CLASSES[size]} ${avatarColor} ${className}`}
      aria-label={name}
    >
      {initials}
    </span>
  )
}

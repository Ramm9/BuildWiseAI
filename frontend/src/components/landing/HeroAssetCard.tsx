import { ImageIcon } from 'lucide-react'
import { useState } from 'react'
import type { HeroCardAsset } from './heroCardAssets'
import TiltedCard, { TiltedCardLayer } from './TiltedCard'

interface HeroAssetCardProps {
  asset: HeroCardAsset
  floating?: boolean
  introDelay?: number
  showTooltip?: boolean
  className?: string
}

export function HeroAssetCard({
  asset,
  floating = true,
  introDelay = 0,
  showTooltip = true,
  className = '',
}: HeroAssetCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const imageMissing = failedSrc === asset.src

  const fallbackSlot = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-[15px] border border-dashed border-[#CBD5E1] px-4 py-4 text-center">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
        <ImageIcon className="h-4 w-4" />
      </div>
      <p className="mt-2 text-xs font-semibold text-[#18213B]">{asset.title}</p>
      <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
        Pending image:
      </p>
      <code className="mt-1 max-w-full truncate rounded-md border border-white/80 bg-white/80 px-2 py-0.5 text-[10px] text-[#475569]">
        {asset.filename}
      </code>
    </div>
  )

  const backFace = (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white/90 via-[#F7F9FF]/90 to-[#F0F4FF]/95 p-4 text-left">
      <div>
        <span className="inline-flex rounded-md bg-[#215DE9]/10 px-2 py-0.5 text-[10px] font-semibold text-[#215DE9]">
          BuildWise AI
        </span>
        <h3 className="mt-2 text-sm font-semibold text-[#18213B]">
          {asset.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
          {asset.backSummary}
        </p>
      </div>
      <p className="text-[10px] font-medium text-[#215DE9]">
        Click to flip back
      </p>
    </div>
  )

  const surfaceClass =
    asset.surfaceVariant === 'cutout' && !imageMissing
      ? 'tilted-card--cutout'
      : 'tilted-card--glass'

  return (
    <TiltedCard
      imageSrc={imageMissing ? undefined : asset.src}
      altText={asset.alt}
      captionText={asset.title}
      containerHeight="100%"
      containerWidth="100%"
      imageHeight="100%"
      imageWidth="100%"
      imageFit={asset.fit}
      rotateAmplitude={12}
      scaleOnHover={1.05}
      glare={0.5}
      shadow={0.5}
      radius={15}
      floating={floating}
      intro={true}
      introDelay={introDelay}
      showTooltip={showTooltip}
      onImageError={() => setFailedSrc(asset.src)}
      fallbackContent={fallbackSlot}
      backContent={backFace}
      className={`${surfaceClass} ${className}`.trim()}
    >
      {!imageMissing && (
        <TiltedCardLayer depth={30}>
          {asset.surfaceVariant === 'cutout' ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end p-2.5">
              <span className="inline-flex items-center rounded-lg border border-[#E7ECF3] bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[#18213B] shadow-xs backdrop-blur-md">
                {asset.roleBadge}
              </span>
            </div>
          ) : (
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 flex bg-gradient-to-t from-[#18213B]/72 via-[#18213B]/22 to-transparent p-3 ${
                asset.badgeAlign === 'right' ? 'justify-end' : 'justify-start'
              }`}
            >
              <span className="inline-block text-xs font-semibold text-white drop-shadow-xs">
                {asset.roleBadge}
              </span>
            </div>
          )}
        </TiltedCardLayer>
      )}
    </TiltedCard>
  )
}

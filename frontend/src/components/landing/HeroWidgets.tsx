import { HeroAssetCard } from './HeroAssetCard'
import { HERO_CARD_ASSETS } from './heroCardAssets'

export function HeroWidgets() {
  return (
    <div aria-label="BuildWise AI product preview cards">
      {/* Desktop overlapping 3D TiltedCard composition */}
      <div className="relative hidden h-[470px] w-full lg:block xl:h-[505px]">
        {/* Card 1 — Site Team Schedule (middle/upper-left) */}
        <div className="absolute left-0 top-[56px] z-10 h-[178px] w-[40%] max-w-[244px] xl:h-[190px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['site-team-schedule']}
            introDelay={80}
          />
        </div>

        {/* Card 2 — Sustainable Urban Design (upper-right) */}
        <div className="absolute right-0 top-0 z-10 h-[154px] w-[39%] max-w-[238px] xl:h-[166px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-performance']}
            introDelay={160}
          />
        </div>

        {/* Card 3a — BIM & Site Planning Image Card (middle-right) */}
        <div className="absolute left-[37%] top-[78px] z-20 h-[126px] w-[28%] max-w-[172px] xl:h-[138px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-member-1']}
            introDelay={220}
          />
        </div>

        {/* Card 3b — Active Site Execution Image Card (lower-middle) */}
        <div className="absolute left-[37%] top-[224px] z-20 h-[138px] w-[30%] max-w-[186px] xl:top-[236px] xl:h-[148px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-member-2']}
            introDelay={280}
          />
        </div>

        {/* Card 4 — Active Projects (lower-middle/left) */}
        <div className="absolute bottom-0 left-0 z-30 h-[146px] w-[38%] max-w-[234px] xl:h-[156px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['active-projects']}
            introDelay={340}
          />
        </div>

        {/* Card 5 — AI Assistant (lower-right) */}
        <div className="absolute bottom-2 right-0 z-30 h-[190px] w-[35%] max-w-[216px] xl:h-[206px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['ai-assistant']}
            introDelay={400}
          />
        </div>
      </div>

      {/* Tablet and Mobile responsive layout without overlapping */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        <div className="h-[190px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['site-team-schedule']}
            floating={false}
            showTooltip={false}
          />
        </div>
        <div className="h-[190px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-performance']}
            floating={false}
            showTooltip={false}
          />
        </div>
        <div className="h-[190px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-member-1']}
            floating={false}
            showTooltip={false}
          />
        </div>
        <div className="h-[190px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['team-member-2']}
            floating={false}
            showTooltip={false}
          />
        </div>
        <div className="h-[180px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['active-projects']}
            floating={false}
            showTooltip={false}
          />
        </div>
        <div className="h-[200px]">
          <HeroAssetCard
            asset={HERO_CARD_ASSETS['ai-assistant']}
            floating={false}
            showTooltip={false}
          />
        </div>
      </div>
    </div>
  )
}

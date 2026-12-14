export type StickyRowVariant = 'default' | 'alert' | 'muted'

export type StickyCol1Offset = '100' | '104' | '112' | '132'

export interface StickyRowSurface {
  rowBg: string
  stickyBg: string
}

const ROW_SURFACES: Record<StickyRowVariant, StickyRowSurface> = {
  default: {
    rowBg: 'bg-white hover:bg-[#F7F9FF]',
    stickyBg: 'bg-white group-hover/row:bg-[#F7F9FF]',
  },
  alert: {
    rowBg: 'bg-[#FFF8F8] hover:bg-[#FDF0F0]',
    stickyBg: 'bg-[#FFF8F8] group-hover/row:bg-[#FDF0F0]',
  },
  muted: {
    rowBg: 'bg-[#F7F9FF] hover:bg-[#EEF2FA]',
    stickyBg: 'bg-[#F7F9FF] group-hover/row:bg-[#EEF2FA]',
  },
}

/**
 * Returns matched opaque row and sticky cell background classes so scrolled
 * table columns never bleed through pinned cells during horizontal scroll.
 */
export function getStickyRowSurface(
  variant: StickyRowVariant = 'default',
): StickyRowSurface {
  return ROW_SURFACES[variant]
}

export const STICKY_HEADER_SURFACES = {
  white: 'border-b border-[#E7ECF3] bg-white',
  fafbfd: 'border-y border-[#E7ECF3] bg-[#FAFBFD]',
  f7f9ff: 'border-b border-[#E7ECF3] bg-[#F7F9FF]',
} as const

export const STICKY_COL1_BASE: Record<StickyCol1Offset, string> = {
  '100': 'w-[100px] min-w-[100px] max-w-[100px] sm:sticky sm:left-0',
  '104': 'w-[104px] min-w-[104px] max-w-[104px] sm:sticky sm:left-0',
  '112': 'w-[112px] min-w-[112px] max-w-[112px] sm:sticky sm:left-0',
  '132': 'w-[132px] min-w-[132px] max-w-[132px] sm:sticky sm:left-0',
}

export const STICKY_COL2_BASE: Record<StickyCol1Offset, string> = {
  '100':
    'sm:sticky sm:left-[100px] sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]',
  '104':
    'sm:sticky sm:left-[104px] sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]',
  '112':
    'sm:sticky sm:left-[112px] sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]',
  '132':
    'sm:sticky sm:left-[132px] sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]',
}

export const STICKY_ACTIONS_BASE =
  'w-[76px] min-w-[76px] sm:sticky sm:right-0 sm:border-l sm:border-l-[#E7ECF3] sm:shadow-[-4px_0_8px_-4px_rgba(24,33,59,0.08)]'

/**
 * Computes the sticky right-hand Actions <td> class string, elevating the active
 * dropdown row above sibling sticky Actions cells so menus remain unclipped.
 */
export function getStickyActionsCellClass(
  stickyBg: string,
  isMenuOpen: boolean,
  paddingY = 'py-3',
): string {
  return `relative whitespace-nowrap border-b border-[#E7ECF3] ${paddingY} pl-2 pr-3 text-right ${STICKY_ACTIONS_BASE} ${stickyBg} ${
    isMenuOpen ? 'z-40 sm:z-40' : 'z-10 sm:z-10'
  }`
}

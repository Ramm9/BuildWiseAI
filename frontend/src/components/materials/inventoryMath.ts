import type {
  Material,
  MaterialCategory,
  MaterialWithStock,
  StockStatus,
  StockTransaction,
  UnitOfMeasurement,
} from '../../types/material'
import type { Project } from '../../types/project'

export const ALL_MATERIAL_CATEGORIES: readonly MaterialCategory[] = [
  'Cement',
  'Steel',
  'Sand & Aggregates',
  'Bricks & Blocks',
  'Electrical',
  'Plumbing',
  'Paint & Finishing',
  'Equipment',
  'Other',
]

export const ALL_UNITS_OF_MEASUREMENT: readonly UnitOfMeasurement[] = [
  'Bags',
  'Kilograms',
  'Tonnes',
  'Cubic metres',
  'Pieces',
  'Litres',
  'Boxes',
]

export const ALL_STOCK_STATUSES: readonly StockStatus[] = [
  'In Stock',
  'Low Stock',
  'Out of Stock',
]

export const STOCK_STATUS_BADGE_CLASS: Record<StockStatus, string> = {
  'In Stock': 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  'Low Stock': 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  'Out of Stock': 'border border-red-200 bg-red-50 text-red-700',
}

export const STOCK_STATUS_BAR_CLASS: Record<StockStatus, string> = {
  'In Stock': 'bg-[#63D2A1]',
  'Low Stock': 'bg-[#FECE0A]',
  'Out of Stock': 'bg-red-500',
}

export interface StockMetrics {
  totalReceived: number
  totalUsed: number
  availableQuantity: number
  stockStatus: StockStatus
  transactionCount: number
}

export function determineStockStatus(
  availableQuantity: number,
  reorderLevel: number,
): StockStatus {
  if (availableQuantity <= 0) return 'Out of Stock'
  if (availableQuantity <= reorderLevel) return 'Low Stock'
  return 'In Stock'
}

export function computeMaterialStockMetrics(
  material: Pick<Material, 'id' | 'reorderLevel'>,
  transactions: StockTransaction[],
): StockMetrics {
  let totalReceived = 0
  let totalUsed = 0
  let transactionCount = 0

  for (const trx of transactions) {
    if (trx.materialId !== material.id) continue
    transactionCount += 1
    const qty = Number.isFinite(trx.quantity) && trx.quantity > 0 ? trx.quantity : 0
    if (trx.type === 'stock_in') {
      totalReceived += qty
    } else {
      totalUsed += qty
    }
  }

  const rawAvailable = totalReceived - totalUsed
  const availableQuantity = rawAvailable > 0 ? Number(rawAvailable.toFixed(2)) : 0
  const stockStatus = determineStockStatus(
    availableQuantity,
    material.reorderLevel,
  )

  return {
    totalReceived: Number(totalReceived.toFixed(2)),
    totalUsed: Number(totalUsed.toFixed(2)),
    availableQuantity,
    stockStatus,
    transactionCount,
  }
}

export function buildEnrichedMaterials(
  materials: Material[],
  transactions: StockTransaction[],
): MaterialWithStock[] {
  return materials.map((material) => {
    const metrics = computeMaterialStockMetrics(material, transactions)
    return {
      ...material,
      ...metrics,
    }
  })
}

export interface UnitQuantitySummary {
  unit: UnitOfMeasurement
  available: number
  received: number
  used: number
  materialCount: number
}

export interface InventoryKpiSummary {
  totalMaterials: number
  materialsWithAvailableStock: number
  lowStockCount: number
  outOfStockCount: number
  inStockCount: number
  availableByUnit: UnitQuantitySummary[]
  usedByUnit: UnitQuantitySummary[]
}

export function groupStockQuantitiesByUnit(
  materials: MaterialWithStock[],
): UnitQuantitySummary[] {
  const map = new Map<UnitOfMeasurement, UnitQuantitySummary>()
  for (const item of materials) {
    const existing = map.get(item.unit) ?? {
      unit: item.unit,
      available: 0,
      received: 0,
      used: 0,
      materialCount: 0,
    }
    existing.available = Number(
      (existing.available + item.availableQuantity).toFixed(2),
    )
    existing.received = Number(
      (existing.received + item.totalReceived).toFixed(2),
    )
    existing.used = Number((existing.used + item.totalUsed).toFixed(2))
    existing.materialCount += 1
    map.set(item.unit, existing)
  }
  return Array.from(map.values()).sort((a, b) => b.available - a.available)
}

export function calculateInventoryKpiSummary(
  enrichedMaterials: MaterialWithStock[],
): InventoryKpiSummary {
  const active = enrichedMaterials.filter((item) => !item.archived)
  let materialsWithAvailableStock = 0
  let lowStockCount = 0
  let outOfStockCount = 0
  let inStockCount = 0

  for (const item of active) {
    if (item.availableQuantity > 0) {
      materialsWithAvailableStock += 1
    }
    if (item.stockStatus === 'Out of Stock') outOfStockCount += 1
    else if (item.stockStatus === 'Low Stock') lowStockCount += 1
    else inStockCount += 1
  }

  const byUnit = groupStockQuantitiesByUnit(active)

  return {
    totalMaterials: active.length,
    materialsWithAvailableStock,
    lowStockCount,
    outOfStockCount,
    inStockCount,
    availableByUnit: byUnit.filter((entry) => entry.available > 0),
    usedByUnit: [...byUnit]
      .filter((entry) => entry.used > 0)
      .sort((a, b) => b.used - a.used),
  }
}

export interface CategoryStockSummary {
  category: MaterialCategory
  itemCount: number
  inStockCount: number
  lowStockCount: number
  outOfStockCount: number
  lowOrOutCount: number
  unitSummaries: UnitQuantitySummary[]
}

export function buildStockByCategory(
  enrichedMaterials: MaterialWithStock[],
): CategoryStockSummary[] {
  const active = enrichedMaterials.filter((item) => !item.archived)
  const groupedItems = new Map<MaterialCategory, MaterialWithStock[]>()

  for (const item of active) {
    const existing = groupedItems.get(item.category) ?? []
    existing.push(item)
    groupedItems.set(item.category, existing)
  }

  return Array.from(groupedItems.entries())
    .map(([category, items]) => {
      let inStockCount = 0
      let lowStockCount = 0
      let outOfStockCount = 0
      for (const item of items) {
        if (item.stockStatus === 'Out of Stock') outOfStockCount += 1
        else if (item.stockStatus === 'Low Stock') lowStockCount += 1
        else inStockCount += 1
      }
      return {
        category,
        itemCount: items.length,
        inStockCount,
        lowStockCount,
        outOfStockCount,
        lowOrOutCount: lowStockCount + outOfStockCount,
        unitSummaries: groupStockQuantitiesByUnit(items),
      }
    })
    .sort((a, b) => b.itemCount - a.itemCount)
}

export interface ProjectMaterialUsageSummary {
  projectId: string
  projectName: string
  materialCount: number
  stockInCount: number
  stockOutCount: number
  totalTransactions: number
  unitSummaries: UnitQuantitySummary[]
}

export function buildUsageByProject(
  enrichedMaterials: MaterialWithStock[],
  projects: Project[],
  transactions: StockTransaction[] = [],
): ProjectMaterialUsageSummary[] {
  const activeMaterials = enrichedMaterials.filter((item) => !item.archived)
  const activeMaterialIds = new Set(activeMaterials.map((item) => item.id))

  return projects
    .filter((p) => !p.archived)
    .map((project) => {
      const items = activeMaterials.filter((m) => m.projectId === project.id)
      const projectTransactions = transactions.filter(
        (trx) =>
          trx.projectId === project.id && activeMaterialIds.has(trx.materialId),
      )
      const stockInCount = projectTransactions.filter(
        (trx) => trx.type === 'stock_in',
      ).length
      const stockOutCount = projectTransactions.filter(
        (trx) => trx.type === 'stock_out',
      ).length

      return {
        projectId: project.id,
        projectName: project.name,
        materialCount: items.length,
        stockInCount,
        stockOutCount,
        totalTransactions: stockInCount + stockOutCount,
        unitSummaries: groupStockQuantitiesByUnit(items),
      }
    })
}

export function formatUnitSummaryList(
  summaries: UnitQuantitySummary[],
  field: 'available' | 'received' | 'used',
  maxItems = 2,
): string {
  const nonZero = summaries.filter((entry) => entry[field] > 0)
  if (nonZero.length === 0) return '0 units'
  const head = nonZero
    .slice(0, maxItems)
    .map((entry) => `${formatQuantity(entry[field])} ${entry.unit}`)
    .join(' · ')
  return nonZero.length > maxItems
    ? `${head} +${nonZero.length - maxItems} more`
    : head
}

export function formatQuantity(qty: number): string {
  if (!Number.isFinite(qty)) return '0'
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(qty)
}

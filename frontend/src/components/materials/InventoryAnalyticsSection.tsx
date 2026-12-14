import {
  AlertTriangle,
  ArrowDownToLine,
  BarChart3,
  Layers,
  PackageCheck,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import type {
  MaterialWithStock,
  StockTransaction,
  Supplier,
} from '../../types/material'
import type { Project } from '../../types/project'
import {
  STOCK_STATUS_BADGE_CLASS,
  buildStockByCategory,
  buildUsageByProject,
  formatQuantity,
  formatUnitSummaryList,
} from './inventoryMath'

interface InventoryAnalyticsSectionProps {
  materials: MaterialWithStock[]
  transactions: StockTransaction[]
  projects: Project[]
  suppliers: Supplier[]
  onRestockMaterial: (material: MaterialWithStock) => void
  onViewMaterialDetails: (material: MaterialWithStock) => void
}

export const InventoryAnalyticsSection = memo(
  function InventoryAnalyticsSection({
    materials,
    transactions,
    projects,
    suppliers,
    onRestockMaterial,
    onViewMaterialDetails,
  }: InventoryAnalyticsSectionProps) {
    const [hoveredCategoryIdx, setHoveredCategoryIdx] = useState<number | null>(
      null,
    )
    const [hoveredProjectIdx, setHoveredProjectIdx] = useState<number | null>(
      null,
    )

    const categoryStats = useMemo(
      () => buildStockByCategory(materials),
      [materials],
    )
    const projectUsage = useMemo(
      () => buildUsageByProject(materials, projects, transactions),
      [materials, projects, transactions],
    )

    const supplierMap = useMemo(
      () => new Map(suppliers.map((item) => [item.id, item])),
      [suppliers],
    )
    const projectMap = useMemo(
      () => new Map(projects.map((item) => [item.id, item])),
      [projects],
    )

    const { alertList, outOfStockCount, lowStockCount } = useMemo(() => {
      const items = materials
        .filter(
          (item) =>
            !item.archived &&
            (item.stockStatus === 'Out of Stock' ||
              item.stockStatus === 'Low Stock'),
        )
        .sort((a, b) => {
          if (a.stockStatus !== b.stockStatus) {
            return a.stockStatus === 'Out of Stock' ? -1 : 1
          }
          const aRatio =
            a.reorderLevel > 0 ? a.availableQuantity / a.reorderLevel : 0
          const bRatio =
            b.reorderLevel > 0 ? b.availableQuantity / b.reorderLevel : 0
          return aRatio - bRatio
        })

      return {
        alertList: items,
        outOfStockCount: items.filter(
          (item) => item.stockStatus === 'Out of Stock',
        ).length,
        lowStockCount: items.filter(
          (item) => item.stockStatus === 'Low Stock',
        ).length,
      }
    }, [materials])

    const maxCategoryItems = useMemo(
      () => Math.max(1, ...categoryStats.map((item) => item.itemCount)),
      [categoryStats],
    )
    const maxProjectTransactions = useMemo(
      () =>
        Math.max(
          1,
          ...projectUsage.map((item) =>
            Math.max(item.stockInCount, item.stockOutCount),
          ),
        ),
      [projectUsage],
    )

    const hoveredCategory =
      hoveredCategoryIdx !== null
        ? categoryStats[hoveredCategoryIdx] ?? null
        : null
    const hoveredProject =
      hoveredProjectIdx !== null
        ? projectUsage[hoveredProjectIdx] ?? null
        : null

    return (
      <section
        aria-label="Inventory analytics"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        {/* 1. Stock Levels by Material Category */}
        <article className="surface-card flex flex-col justify-between p-4 sm:p-5 xl:col-span-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#18213B]">
                  Stock Levels by Category
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Item health &amp; unit-grouped available quantities
                </p>
              </div>
            </div>

            <div className="mt-3 flex min-h-7 items-center justify-between gap-2 rounded-lg bg-[#F7F9FF] px-2.5 py-1 text-[11px]">
              {hoveredCategory ? (
                <>
                  <span className="shrink-0 font-semibold text-[#18213B]">
                    {hoveredCategory.category}
                  </span>
                  <span className="truncate text-right text-[#64748B]">
                    {formatUnitSummaryList(
                      hoveredCategory.unitSummaries,
                      'available',
                      3,
                    )}
                  </span>
                </>
              ) : (
                <span className="text-[#64748B]">
                  Hover a category for unit-grouped quantities
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {categoryStats.slice(0, 6).map((row, idx) => {
                const countRatio = (row.itemCount / maxCategoryItems) * 100
                const unitLabel = formatUnitSummaryList(
                  row.unitSummaries,
                  'available',
                  2,
                )

                return (
                  <div
                    key={row.category}
                    onMouseEnter={() => setHoveredCategoryIdx(idx)}
                    onMouseLeave={() => setHoveredCategoryIdx(null)}
                    className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-[#F7F9FF]"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-medium text-[#18213B]">
                        {row.category}{' '}
                        <span className="text-[#64748B]">
                          ({row.inStockCount}/{row.itemCount} healthy)
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-[#18213B]">
                        {unitLabel}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                      <div
                        className={`h-full rounded-full ${
                          row.lowOrOutCount > 0 ? 'bg-[#FECE0A]' : 'bg-[#63D2A1]'
                        }`}
                        style={{ width: `${Math.max(8, countRatio)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 border-t border-[#E7ECF3] pt-2.5 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
              All In Stock
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FECE0A]" />
              Has Low / Out Stock
            </span>
          </div>
        </article>

        {/* 2. Material Usage by Project */}
        <article className="surface-card flex flex-col justify-between p-4 sm:p-5 xl:col-span-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#18213B]">
                  Material Usage by Project
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Stock-in vs usage transactions &amp; unit-grouped consumption
                </p>
              </div>
            </div>

            <div className="mt-3 flex min-h-7 items-center justify-between gap-2 rounded-lg bg-[#F7F9FF] px-2.5 py-1 text-[11px]">
              {hoveredProject ? (
                <>
                  <span className="shrink-0 font-semibold text-[#18213B]">
                    {hoveredProject.projectName}
                  </span>
                  <span className="truncate text-right text-[#64748B]">
                    Used:{' '}
                    {formatUnitSummaryList(
                      hoveredProject.unitSummaries,
                      'used',
                      3,
                    )}
                  </span>
                </>
              ) : (
                <span className="text-[#64748B]">
                  Hover a project for unit-wise site usage
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {projectUsage.slice(0, 6).map((row, idx) => {
                const inWidth =
                  (row.stockInCount / maxProjectTransactions) * 100
                const outWidth =
                  (row.stockOutCount / maxProjectTransactions) * 100

                return (
                  <div
                    key={row.projectId}
                    onMouseEnter={() => setHoveredProjectIdx(idx)}
                    onMouseLeave={() => setHoveredProjectIdx(null)}
                    className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-[#F7F9FF]"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-medium text-[#18213B]">
                        {row.projectName}{' '}
                        <span className="text-[#64748B]">
                          ({row.materialCount} items)
                        </span>
                      </span>
                      <span className="shrink-0 text-[#64748B]">
                        {row.stockInCount} in · {row.stockOutCount} out
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0F4FF]">
                        <div
                          className="h-full rounded-full bg-[#215DE9]"
                          style={{
                            width: `${row.stockInCount > 0 ? Math.max(6, inWidth) : 0}%`,
                          }}
                        />
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F7F9FF]">
                        <div
                          className="h-full rounded-full bg-[#63D2A1]"
                          style={{
                            width: `${row.stockOutCount > 0 ? Math.max(6, outWidth) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 border-t border-[#E7ECF3] pt-2.5 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#215DE9]" />
              Stock-In Logs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#63D2A1]" />
              Usage Logs
            </span>
          </div>
        </article>

        {/* 3. Low & Out-of-Stock Alerts */}
        <article className="surface-card flex flex-col justify-between p-4 sm:p-5 xl:col-span-4">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FECE0A]/25 text-amber-900">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#18213B]">
                    Low &amp; Out-of-Stock Alerts
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Active items at or below reorder threshold
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                  {outOfStockCount} out
                </span>
                <span className="rounded-full border border-[#FECE0A]/55 bg-[#FECE0A]/25 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                  {lowStockCount} low
                </span>
              </div>
            </div>

            {alertList.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] p-6 text-center">
                <PackageCheck className="h-6 w-6 text-emerald-600" />
                <p className="mt-2 text-xs font-semibold text-[#18213B]">
                  All site stock levels healthy
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  Every active material is above its reorder threshold.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {alertList.slice(0, 5).map((item) => {
                  const project = projectMap.get(item.projectId)
                  const supplier = supplierMap.get(item.supplierId)
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-white p-3"
                    >
                      {/* Top row: full name up to 2 lines + fixed status badge */}
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          title={item.name}
                          onClick={() => onViewMaterialDetails(item)}
                          className="line-clamp-2 min-h-[2rem] flex-1 cursor-pointer text-left text-xs font-semibold leading-snug text-[#18213B] hover:text-[#215DE9]"
                        >
                          {item.name}
                        </button>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${STOCK_STATUS_BADGE_CLASS[item.stockStatus]}`}
                        >
                          {item.stockStatus}
                        </span>
                      </div>

                      {/* Bottom row: project, quantity+unit, supplier, and Restock action */}
                      <div className="flex items-end justify-between gap-2 border-t border-[#E7ECF3]/70 pt-2">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="truncate text-[11px] text-[#64748B]">
                            {project?.name ?? item.projectId} ·{' '}
                            <strong className="text-[#18213B]">
                              {formatQuantity(item.availableQuantity)} / Min{' '}
                              {formatQuantity(item.reorderLevel)} {item.unit}
                            </strong>
                          </p>
                          {supplier && (
                            <p className="truncate text-[10px] text-[#64748B]">
                              Supplier: {supplier.name}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRestockMaterial(item)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#AFC5FF] bg-[#F0F4FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#215DE9] transition-colors hover:bg-[#215DE9] hover:text-white"
                        >
                          <ArrowDownToLine className="h-3 w-3" />
                          <span>Restock</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </article>
      </section>
    )
  },
)

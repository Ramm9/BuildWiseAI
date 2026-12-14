import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  CheckCircle2,
  History,
  Package,
  PackageX,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { InventoryAnalyticsSection } from '../components/materials/InventoryAnalyticsSection'
import {
  MaterialActionConfirmModal,
  type MaterialActionType,
} from '../components/materials/MaterialActionConfirmModal'
import { MaterialDetailsModal } from '../components/materials/MaterialDetailsModal'
import { MaterialFormModal } from '../components/materials/MaterialFormModal'
import { MaterialsTable } from '../components/materials/MaterialsTable'
import { StockTransactionModal } from '../components/materials/StockTransactionModal'
import {
  ALL_MATERIAL_CATEGORIES,
  ALL_STOCK_STATUSES,
  calculateInventoryKpiSummary,
  formatQuantity,
} from '../components/materials/inventoryMath'
import { formatDisplayDate } from '../components/projects/projectStatusStyles'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../components/shared/tableStickyStyles'
import type {
  Material,
  MaterialCategory,
  MaterialFormValues,
  MaterialWithStock,
  StockInFormValues,
  StockOutFormValues,
  StockStatus,
  StockTransaction,
  StockTransactionType,
  Supplier,
} from '../types/material'
import type { Project } from '../types/project'
import type { Task } from '../types/task'

type MaterialSortOption = 'name-asc' | 'name-desc' | 'qty-desc' | 'qty-asc'

interface MaterialsPageProps {
  projects: Project[]
  materials: MaterialWithStock[]
  transactions: StockTransaction[]
  suppliers: Supplier[]
  tasks: Task[]
  todayIso: string
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
  onCreateMaterial: (values: MaterialFormValues) => Material
  onEditMaterial: (materialId: string, values: MaterialFormValues) => void
  onToggleArchiveMaterial: (materialId: string) => void
  onDeleteMaterial: (materialId: string) => boolean
  onRecordStockIn: (values: StockInFormValues) => StockTransaction | null
  onRecordStockOut: (values: StockOutFormValues) => StockTransaction | null
}

export function MaterialsPage({
  projects,
  materials,
  transactions,
  suppliers,
  tasks,
  todayIso,
  globalSearchQuery,
  onOpenProjectDetails,
  onCreateMaterial,
  onEditMaterial,
  onToggleArchiveMaterial,
  onDeleteMaterial,
  onRecordStockIn,
  onRecordStockOut,
}: MaterialsPageProps) {
  const [localSearch, setLocalSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState<string>('All')
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | MaterialCategory
  >('All')
  const [stockStatusFilter, setStockStatusFilter] = useState<
    'All' | StockStatus
  >('All')
  const [supplierFilter, setSupplierFilter] = useState<string>('All')
  const [showArchived, setShowArchived] = useState(false)
  const [sortBy, setSortBy] = useState<MaterialSortOption>('name-asc')

  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(
    null,
  )
  const [materialFormState, setMaterialFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: MaterialWithStock | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [stockModalState, setStockModalState] = useState<{
    isOpen: boolean
    type: StockTransactionType
    material: MaterialWithStock | null
  }>({
    isOpen: false,
    type: 'stock_in',
    material: null,
  })
  const [confirmState, setConfirmState] = useState<{
    material: MaterialWithStock | null
    action: MaterialActionType | null
  }>({
    material: null,
    action: null,
  })
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const activeProjects = useMemo(
    () => projects.filter((item) => !item.archived),
    [projects],
  )
  const activeProjectIds = useMemo(
    () => new Set(activeProjects.map((item) => item.id)),
    [activeProjects],
  )
  const activeProjectMaterials = useMemo(
    () => materials.filter((item) => activeProjectIds.has(item.projectId)),
    [materials, activeProjectIds],
  )

  const kpis = useMemo(
    () => calculateInventoryKpiSummary(activeProjectMaterials),
    [activeProjectMaterials],
  )
  const archivedCount = useMemo(
    () => activeProjectMaterials.filter((item) => item.archived).length,
    [activeProjectMaterials],
  )

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const supplierMap = useMemo(
    () => new Map(suppliers.map((item) => [item.id, item])),
    [suppliers],
  )
  const taskMap = useMemo(
    () => new Map(tasks.map((item) => [item.id, item])),
    [tasks],
  )

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredMaterials = useMemo(() => {
    const list = activeProjectMaterials.filter((material) => {
      if (!showArchived && material.archived) return false
      if (projectFilter !== 'All' && material.projectId !== projectFilter) {
        return false
      }
      if (categoryFilter !== 'All' && material.category !== categoryFilter) {
        return false
      }
      if (
        stockStatusFilter !== 'All' &&
        material.stockStatus !== stockStatusFilter
      ) {
        return false
      }
      if (supplierFilter !== 'All' && material.supplierId !== supplierFilter) {
        return false
      }
      if (combinedSearch) {
        const projectName =
          projectMap.get(material.projectId)?.name.toLowerCase() ?? ''
        const supplierName =
          supplierMap.get(material.supplierId)?.name.toLowerCase() ?? ''
        const matchesQuery =
          material.name.toLowerCase().includes(combinedSearch) ||
          material.id.toLowerCase().includes(combinedSearch) ||
          material.storageLocation.toLowerCase().includes(combinedSearch) ||
          projectName.includes(combinedSearch) ||
          supplierName.includes(combinedSearch)
        if (!matchesQuery) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'qty-desc':
          return b.availableQuantity - a.availableQuantity
        case 'qty-asc':
          return a.availableQuantity - b.availableQuantity
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name)
      }
    })
  }, [
    activeProjectMaterials,
    showArchived,
    projectFilter,
    categoryFilter,
    stockStatusFilter,
    supplierFilter,
    combinedSearch,
    projectMap,
    supplierMap,
    sortBy,
  ])

  const recentTransactions = useMemo(() => {
    return transactions
      .filter((trx) => {
        if (!activeProjectIds.has(trx.projectId)) return false
        if (projectFilter !== 'All' && trx.projectId !== projectFilter) {
          return false
        }
        return true
      })
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
      .slice(0, 10)
  }, [transactions, activeProjectIds, projectFilter])

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    projectFilter !== 'All' ||
    categoryFilter !== 'All' ||
    stockStatusFilter !== 'All' ||
    supplierFilter !== 'All' ||
    showArchived ||
    sortBy !== 'name-asc'

  const handleClearFilters = () => {
    setLocalSearch('')
    setProjectFilter('All')
    setCategoryFilter('All')
    setStockStatusFilter('All')
    setSupplierFilter('All')
    setShowArchived(false)
    setSortBy('name-asc')
  }

  const selectedMaterial = selectedMaterialId
    ? materials.find((item) => item.id === selectedMaterialId) ?? null
    : null

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#18213B] sm:text-2xl">
            Materials & Inventory
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            Manage construction materials, monitor stock levels and track material usage across your projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setStockModalState({
                isOpen: true,
                type: 'stock_in',
                material: null,
              })
            }
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-700"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            <span>Record Stock In</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStockModalState({
                isOpen: true,
                type: 'stock_out',
                material: null,
              })
            }
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5 text-[#215DE9]" />
            <span>Record Material Usage</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setMaterialFormState({
                isOpen: true,
                mode: 'create',
                target: null,
              })
            }
            className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Add Material</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4 Statistics Cards */}
      <section
        aria-label="Inventory summary cards"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div
          className="surface-card p-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Total Materials
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(kpis.totalMaterials).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.inStockCount} healthy · across {activeProjects.length} active
            projects
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Materials with Available Stock
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-700">
              <Boxes className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(kpis.materialsWithAvailableStock).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.totalMaterials > 0
              ? `of ${kpis.totalMaterials} active items with quantity > 0 (${kpis.availableByUnit.length} units)`
              : 'No active materials registered'}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Low Stock Items
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(kpis.lowStockCount).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            At or below reorder threshold
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Out of Stock Items
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <PackageX className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(kpis.outOfStockCount).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Require immediate restocking
          </p>
        </div>
      </section>

      {/* Inventory Analytics */}
      <InventoryAnalyticsSection
        materials={activeProjectMaterials}
        transactions={transactions}
        projects={projects}
        suppliers={suppliers}
        onRestockMaterial={(material) =>
          setStockModalState({
            isOpen: true,
            type: 'stock_in',
            material,
          })
        }
        onViewMaterialDetails={(material) =>
          setSelectedMaterialId(material.id)
        }
      />

      {/* Search & Combined Filters + 10-Column Materials Table */}
      <section aria-label="Materials listing" className="surface-card p-4 sm:p-5">
        <div className="space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search materials..."
                aria-label="Search materials by name or ID"
                className="bw-input w-full py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter materials by project"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Projects</option>
                {activeProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as 'All' | MaterialCategory,
                  )
                }
                aria-label="Filter materials by category"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Categories</option>
                {ALL_MATERIAL_CATEGORIES.map((categoryOpt) => (
                  <option key={categoryOpt} value={categoryOpt}>
                    {categoryOpt}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={stockStatusFilter}
                onChange={(e) =>
                  setStockStatusFilter(e.target.value as 'All' | StockStatus)
                }
                aria-label="Filter materials by stock status"
                className="bw-input w-full px-3 py-2 text-xs"
              >
                <option value="All">All Stock Statuses</option>
                {ALL_STOCK_STATUSES.map((statusOpt) => (
                  <option key={statusOpt} value={statusOpt}>
                    {statusOpt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#64748B]">
                Showing{' '}
                <strong className="font-semibold text-[#18213B]">
                  {filteredMaterials.length}
                </strong>{' '}
                material{filteredMaterials.length === 1 ? '' : 's'}
              </span>

              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                aria-label="Filter materials by supplier"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              >
                <option value="All">All Suppliers</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as MaterialSortOption)
                }
                aria-label="Sort materials"
                className="bw-input h-8 w-auto px-2.5 py-1 text-xs"
              >
                <option value="name-asc">Sort: Name (A–Z)</option>
                <option value="name-desc">Sort: Name (Z–A)</option>
                <option value="qty-desc">
                  Sort: Available Qty (High to Low)
                </option>
                <option value="qty-asc">
                  Sort: Available Qty (Low to High)
                </option>
              </select>

              {archivedCount > 0 && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#64748B] hover:text-[#18213B]">
                  <input
                    type="checkbox"
                    checked={showArchived}
                    onChange={(e) => setShowArchived(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#E7ECF3] accent-[#215DE9]"
                  />
                  <span>Include archived ({archivedCount})</span>
                </label>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex cursor-pointer items-center gap-1 self-start rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] transition-colors hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <MaterialsTable
            materials={filteredMaterials}
            projects={projects}
            suppliers={suppliers}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onCreateMaterial={() =>
              setMaterialFormState({
                isOpen: true,
                mode: 'create',
                target: null,
              })
            }
            onViewDetails={(material) => setSelectedMaterialId(material.id)}
            onRecordStockIn={(material) =>
              setStockModalState({
                isOpen: true,
                type: 'stock_in',
                material,
              })
            }
            onRecordStockOut={(material) =>
              setStockModalState({
                isOpen: true,
                type: 'stock_out',
                material,
              })
            }
            onEditMaterial={(material) =>
              setMaterialFormState({
                isOpen: true,
                mode: 'edit',
                target: material,
              })
            }
            onToggleArchiveMaterial={(material) =>
              setConfirmState({
                material,
                action: material.archived ? 'restore' : 'archive',
              })
            }
            onDeleteMaterial={(material) =>
              setConfirmState({
                material,
                action: 'delete',
              })
            }
            onOpenProjectDetails={onOpenProjectDetails}
          />
        </div>
      </section>

      {/* Recent Stock Transactions Ledger */}
      <section
        aria-label="Recent stock transactions"
        className="surface-card p-4 sm:p-5"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
            <History className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#18213B]">
              Recent Stock Transactions
            </h3>
            <p className="text-xs text-[#64748B]">
              Chronological stock-in receipts and site usage movements driving available quantities
            </p>
          </div>
        </div>

        <div className="mt-3.5 overflow-x-auto">
          <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                <th className={`${STICKY_COL1_BASE['100']} py-2 pl-3 pr-2 sm:z-20`}>
                  Transaction
                </th>
                <th
                  className={`w-[116px] min-w-[116px] max-w-[124px] px-3 py-2 sm:z-20 ${STICKY_COL2_BASE['100']}`}
                >
                  Date
                </th>
                <th className="px-3 py-2">Material</th>
                <th className="px-3 py-2">Project</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Quantity</th>
                <th className="px-3 py-2">Source / Related Task</th>
                <th className="py-2 pl-2 pr-3 text-right">Recorded By</th>
              </tr>
            </thead>
            <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
              {recentTransactions.map((trx) => {
                const proj = projectMap.get(trx.projectId)
                const sup = trx.supplierId
                  ? supplierMap.get(trx.supplierId)
                  : undefined
                const relatedTask = trx.relatedTaskId
                  ? taskMap.get(trx.relatedTaskId)
                  : undefined
                const isIn = trx.type === 'stock_in'
                const surface = getStickyRowSurface('default')

                return (
                  <tr
                    key={trx.id}
                    className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                  >
                    <td
                      className={`whitespace-nowrap py-2.5 pl-3 pr-2 font-semibold text-[#215DE9] sm:z-10 ${STICKY_COL1_BASE['100']} ${surface.stickyBg}`}
                    >
                      {trx.id}
                    </td>
                    <td
                      className={`w-[116px] min-w-[116px] max-w-[124px] whitespace-nowrap px-3 py-2.5 text-[#64748B] sm:z-10 ${STICKY_COL2_BASE['100']} ${surface.stickyBg}`}
                    >
                      {formatDisplayDate(trx.transactionDate)}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#18213B]">
                      {trx.materialName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#64748B]">
                      {proj?.name ?? trx.projectId}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                          isIn
                            ? 'bg-[#63D2A1]/20 text-emerald-800'
                            : 'bg-[#F0F4FF] text-[#215DE9]'
                        }`}
                      >
                        {isIn ? 'Stock In' : 'Stock Out'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                      <span
                        className={isIn ? 'text-emerald-700' : 'text-[#18213B]'}
                      >
                        {isIn ? '+' : '-'}
                        {formatQuantity(trx.quantity)} {trx.unit}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-[#64748B]">
                      {isIn
                        ? `${sup?.name ?? 'Supplier'} (${trx.referenceNumber ?? '—'})`
                        : relatedTask
                          ? `${relatedTask.id} · ${relatedTask.title}`
                          : trx.notes || 'Site consumption'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pl-2 pr-3 text-right text-[#18213B]">
                      {trx.recordedBy}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modals */}
      <MaterialDetailsModal
        material={selectedMaterial}
        project={
          selectedMaterial
            ? (projectMap.get(selectedMaterial.projectId) ?? null)
            : null
        }
        supplier={
          selectedMaterial
            ? (supplierMap.get(selectedMaterial.supplierId) ?? null)
            : null
        }
        transactions={
          selectedMaterial
            ? transactions.filter(
                (item) => item.materialId === selectedMaterial.id,
              )
            : []
        }
        suppliers={suppliers}
        tasks={tasks}
        onClose={() => setSelectedMaterialId(null)}
        onEdit={(material) => {
          setSelectedMaterialId(null)
          setMaterialFormState({
            isOpen: true,
            mode: 'edit',
            target: material,
          })
        }}
        onRecordStockIn={(material) => {
          setSelectedMaterialId(null)
          setStockModalState({
            isOpen: true,
            type: 'stock_in',
            material,
          })
        }}
        onRecordStockOut={(material) => {
          setSelectedMaterialId(null)
          setStockModalState({
            isOpen: true,
            type: 'stock_out',
            material,
          })
        }}
        onOpenProject={onOpenProjectDetails}
      />

      <MaterialFormModal
        isOpen={materialFormState.isOpen}
        mode={materialFormState.mode}
        initialMaterial={materialFormState.target}
        projects={projects}
        suppliers={suppliers}
        onClose={() =>
          setMaterialFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (materialFormState.mode === 'create') {
            const created = onCreateMaterial(values)
            setFeedbackMessage(
              `Material "${created.name}" (${created.id}) registered.`,
            )
          } else if (materialFormState.target) {
            onEditMaterial(materialFormState.target.id, values)
            setFeedbackMessage(
              `Updated material details for "${values.name}".`,
            )
          }
          setMaterialFormState({
            isOpen: false,
            mode: 'create',
            target: null,
          })
        }}
      />

      <StockTransactionModal
        isOpen={stockModalState.isOpen}
        transactionType={stockModalState.type}
        initialMaterial={stockModalState.material}
        todayIso={todayIso}
        materials={activeProjectMaterials}
        projects={projects}
        suppliers={suppliers}
        tasks={tasks}
        onClose={() =>
          setStockModalState({
            isOpen: false,
            type: 'stock_in',
            material: null,
          })
        }
        onSubmitStockIn={(values) => {
          const trx = onRecordStockIn(values)
          if (trx) {
            setFeedbackMessage(
              `Stock In recorded (${trx.id}): +${formatQuantity(trx.quantity)} ${trx.unit} of ${trx.materialName}.`,
            )
          }
          setStockModalState({
            isOpen: false,
            type: 'stock_in',
            material: null,
          })
        }}
        onSubmitStockOut={(values) => {
          const trx = onRecordStockOut(values)
          if (trx) {
            setFeedbackMessage(
              `Material usage recorded (${trx.id}): -${formatQuantity(trx.quantity)} ${trx.unit} of ${trx.materialName}.`,
            )
          }
          setStockModalState({
            isOpen: false,
            type: 'stock_in',
            material: null,
          })
        }}
      />

      <MaterialActionConfirmModal
        material={confirmState.material}
        actionType={confirmState.action}
        onCancel={() => setConfirmState({ material: null, action: null })}
        onConfirm={(resolvedAction) => {
          const target = confirmState.material
          if (!target) return
          if (resolvedAction === 'delete') {
            const deleted = onDeleteMaterial(target.id)
            if (deleted) {
              if (selectedMaterialId === target.id) {
                setSelectedMaterialId(null)
              }
              setFeedbackMessage(
                `Deleted material "${target.name}" (${target.id}).`,
              )
            }
          } else {
            onToggleArchiveMaterial(target.id)
            setFeedbackMessage(
              resolvedAction === 'archive'
                ? `Archived "${target.name}" (${target.id}) with transaction history preserved.`
                : `Restored "${target.name}" (${target.id}) to active inventory.`,
            )
          }
          setConfirmState({ material: null, action: null })
        }}
      />
    </div>
  )
}

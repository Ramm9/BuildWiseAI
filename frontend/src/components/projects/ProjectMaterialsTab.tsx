import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  CheckCircle2,
  History,
  Package,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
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
} from '../../types/material'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import {
  MaterialActionConfirmModal,
  type MaterialActionType,
} from '../materials/MaterialActionConfirmModal'
import { MaterialDetailsModal } from '../materials/MaterialDetailsModal'
import { MaterialFormModal } from '../materials/MaterialFormModal'
import { MaterialsTable } from '../materials/MaterialsTable'
import { StockTransactionModal } from '../materials/StockTransactionModal'
import {
  ALL_MATERIAL_CATEGORIES,
  ALL_STOCK_STATUSES,
  calculateInventoryKpiSummary,
  formatQuantity,
  formatUnitSummaryList,
} from '../materials/inventoryMath'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import { formatDisplayDate } from './projectStatusStyles'

type MaterialSortOption = 'name-asc' | 'name-desc' | 'qty-desc' | 'qty-asc'

interface ProjectMaterialsTabProps {
  project: Project
  allProjects: Project[]
  materials: MaterialWithStock[]
  transactions: StockTransaction[]
  suppliers: Supplier[]
  tasks: Task[]
  todayIso: string
  onCreateMaterial: (values: MaterialFormValues) => Material
  onEditMaterial: (materialId: string, values: MaterialFormValues) => void
  onToggleArchiveMaterial: (materialId: string) => void
  onDeleteMaterial: (materialId: string) => boolean
  onRecordStockIn: (values: StockInFormValues) => StockTransaction | null
  onRecordStockOut: (values: StockOutFormValues) => StockTransaction | null
}

export function ProjectMaterialsTab({
  project,
  allProjects,
  materials,
  transactions,
  suppliers,
  tasks,
  todayIso,
  onCreateMaterial,
  onEditMaterial,
  onToggleArchiveMaterial,
  onDeleteMaterial,
  onRecordStockIn,
  onRecordStockOut,
}: ProjectMaterialsTabProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | MaterialCategory
  >('All')
  const [statusFilter, setStatusFilter] = useState<'All' | StockStatus>('All')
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
  const [feedback, setFeedback] = useState<string | null>(null)

  const kpis = useMemo(
    () => calculateInventoryKpiSummary(materials),
    [materials],
  )
  const archivedCount = useMemo(
    () => materials.filter((item) => item.archived).length,
    [materials],
  )
  const supplierMap = useMemo(
    () => new Map(suppliers.map((item) => [item.id, item])),
    [suppliers],
  )
  const taskMap = useMemo(
    () => new Map(tasks.map((item) => [item.id, item])),
    [tasks],
  )

  const filteredMaterials = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = materials.filter((item) => {
      if (!showArchived && item.archived) return false
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false
      }
      if (statusFilter !== 'All' && item.stockStatus !== statusFilter) {
        return false
      }
      if (query) {
        const supName = supplierMap.get(item.supplierId)?.name.toLowerCase() ?? ''
        const matchesQuery =
          item.name.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.storageLocation.toLowerCase().includes(query) ||
          supName.includes(query)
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
    materials,
    showArchived,
    categoryFilter,
    statusFilter,
    search,
    supplierMap,
    sortBy,
  ])

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort((a, b) =>
        b.transactionDate.localeCompare(a.transactionDate),
      ),
    [transactions],
  )

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All' ||
    showArchived ||
    sortBy !== 'name-asc'

  const handleClearFilters = () => {
    setSearch('')
    setCategoryFilter('All')
    setStatusFilter('All')
    setShowArchived(false)
    setSortBy('name-asc')
  }

  const selectedMaterial = selectedMaterialId
    ? materials.find((item) => item.id === selectedMaterialId) ?? null
    : null

  const lowStockAlertsCount = kpis.lowStockCount + kpis.outOfStockCount
  const stockInCount = useMemo(
    () => transactions.filter((trx) => trx.type === 'stock_in').length,
    [transactions],
  )
  const stockOutCount = transactions.length - stockInCount

  return (
    <div role="tabpanel" className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Action Header */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#18213B]">
            Project Material Inventory
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Stock levels and transactions for {project.name} sync live with the global Materials module.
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
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700"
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
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5 text-[#215DE9]" />
            <span>Record Usage</span>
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
            className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Material</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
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
            <Package className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {String(kpis.totalMaterials).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.inStockCount} healthy items
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Materials with Available Stock
            </span>
            <Boxes className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {String(kpis.materialsWithAvailableStock).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.totalMaterials > 0
              ? `of ${kpis.totalMaterials} active items have stock > 0`
              : `No active materials at ${project.location}`}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Low &amp; Out-of-Stock Alerts
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {String(lowStockAlertsCount).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.lowStockCount} low · {kpis.outOfStockCount} out of stock
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Stock Movements
            </span>
            <ArrowUpFromLine className="h-4 w-4 text-[#215DE9]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18213B]">
            {String(transactions.length).padStart(2, '0')}
          </p>
          <p className="mt-1 truncate text-[11px] text-[#64748B]">
            {stockInCount} receipts · {stockOutCount} usage (
            {formatUnitSummaryList(kpis.usedByUnit, 'used', 2)})
          </p>
        </div>
      </div>

      {/* Project Inventory Filters & Table */}
      <section className="surface-card p-4 sm:p-5">
        <div className="space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search materials..."
                aria-label="Search project materials"
                className="bw-input w-full py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as 'All' | MaterialCategory,
                  )
                }
                aria-label="Filter project materials by category"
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

            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | StockStatus)
                }
                aria-label="Filter project materials by stock status"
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7ECF3] pt-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as MaterialSortOption)
                }
                aria-label="Sort project materials"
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
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#64748B]">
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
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
            projects={allProjects}
            suppliers={suppliers}
            hideProjectColumn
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
              setConfirmState({ material, action: 'delete' })
            }
          />
        </div>
      </section>

      {/* Project Stock-In & Stock-Out History */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
            <History className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#18213B]">
              Stock-In & Stock-Out History
            </h3>
            <p className="text-xs text-[#64748B]">
              Chronological receipts and consumption entries logged for {project.name}
            </p>
          </div>
        </div>

        <div className="mt-3.5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                <th className={`${STICKY_COL1_BASE['100']} py-2 pl-3 pr-2 sm:z-20`}>
                  ID
                </th>
                <th
                  className={`w-[116px] min-w-[116px] max-w-[124px] px-3 py-2 sm:z-20 ${STICKY_COL2_BASE['100']}`}
                >
                  Date
                </th>
                <th className="px-3 py-2">Material</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Quantity</th>
                <th className="px-3 py-2">Supplier / Task</th>
                <th className="py-2 pl-2 pr-3">Notes</th>
              </tr>
            </thead>
            <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
              {sortedTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No stock-in or stock-out movements recorded for this project yet.
                  </td>
                </tr>
              ) : (
                sortedTransactions.map((trx) => {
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
                          className={
                            isIn ? 'text-emerald-700' : 'text-[#18213B]'
                          }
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
                            : 'General usage'}
                      </td>
                      <td className="py-2.5 pl-2 pr-3 text-[11px] text-[#64748B]">
                        {trx.notes || '—'}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modals (pre-scoped to current project) */}
      <MaterialDetailsModal
        material={selectedMaterial}
        project={project}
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
      />

      <MaterialFormModal
        isOpen={materialFormState.isOpen}
        mode={materialFormState.mode}
        initialMaterial={materialFormState.target}
        fixedProjectId={project.id}
        projects={allProjects}
        suppliers={suppliers}
        onClose={() =>
          setMaterialFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (materialFormState.mode === 'create') {
            const created = onCreateMaterial(values)
            setFeedback(`Material "${created.name}" (${created.id}) added.`)
          } else if (materialFormState.target) {
            onEditMaterial(materialFormState.target.id, values)
            setFeedback(`Updated material "${values.name}".`)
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
        fixedProjectId={project.id}
        todayIso={todayIso}
        materials={materials}
        projects={allProjects}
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
            setFeedback(
              `Stock In (${trx.id}): +${formatQuantity(trx.quantity)} ${trx.unit} of ${trx.materialName}.`,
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
            setFeedback(
              `Usage (${trx.id}): -${formatQuantity(trx.quantity)} ${trx.unit} of ${trx.materialName}.`,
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
              setFeedback(`Deleted material "${target.name}".`)
            }
          } else {
            onToggleArchiveMaterial(target.id)
            setFeedback(
              resolvedAction === 'archive'
                ? `Archived "${target.name}" with transaction history preserved.`
                : `Restored "${target.name}" to active inventory.`,
            )
          }
          setConfirmState({ material: null, action: null })
        }}
      />
    </div>
  )
}

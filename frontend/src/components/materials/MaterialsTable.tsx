import {
  Archive,
  ArchiveRestore,
  ArrowDownToLine,
  ArrowUpFromLine,
  Eye,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MaterialWithStock, Supplier } from '../../types/material'
import type { Project } from '../../types/project'
import {
  STOCK_STATUS_BADGE_CLASS,
  formatQuantity,
} from './inventoryMath'

interface MaterialsTableProps {
  materials: MaterialWithStock[]
  projects: Project[]
  suppliers: Supplier[]
  hideProjectColumn?: boolean
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onCreateMaterial?: () => void
  onViewDetails: (material: MaterialWithStock) => void
  onRecordStockIn: (material: MaterialWithStock) => void
  onRecordStockOut: (material: MaterialWithStock) => void
  onEditMaterial: (material: MaterialWithStock) => void
  onToggleArchiveMaterial: (material: MaterialWithStock) => void
  onDeleteMaterial: (material: MaterialWithStock) => void
  onOpenProjectDetails?: (projectId: string) => void
}

export function MaterialsTable({
  materials,
  projects,
  suppliers,
  hideProjectColumn = false,
  hasActiveFilters = false,
  onClearFilters,
  onCreateMaterial,
  onViewDetails,
  onRecordStockIn,
  onRecordStockOut,
  onEditMaterial,
  onToggleArchiveMaterial,
  onDeleteMaterial,
  onOpenProjectDetails,
}: MaterialsTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openMenuId) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpenMenuId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openMenuId])

  const projectMap = new Map(projects.map((item) => [item.id, item]))
  const supplierMap = new Map(suppliers.map((item) => [item.id, item]))
  const colSpan = hideProjectColumn ? 9 : 10

  return (
    <div ref={containerRef} className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            <th className="w-[100px] min-w-[100px] max-w-[100px] whitespace-nowrap border-b border-[#E7ECF3] bg-white py-2.5 pl-3 pr-2 sm:sticky sm:left-0 sm:z-20">
              Material ID
            </th>
            <th className="w-[220px] min-w-[210px] max-w-[240px] border-b border-[#E7ECF3] bg-white px-3 py-2.5 sm:sticky sm:left-[100px] sm:z-20 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]">
              Material Name
            </th>
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Category
            </th>
            {!hideProjectColumn && (
              <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
                Project
              </th>
            )}
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Available Quantity
            </th>
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Unit
            </th>
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Reorder Level
            </th>
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Supplier
            </th>
            <th className="whitespace-nowrap border-b border-[#E7ECF3] bg-white px-3 py-2.5">
              Stock Status
            </th>
            <th className="w-[76px] min-w-[76px] whitespace-nowrap border-b border-[#E7ECF3] bg-white py-2.5 pl-2 pr-3 text-right sm:sticky sm:right-0 sm:z-20 sm:border-l sm:border-l-[#E7ECF3] sm:shadow-[-4px_0_8px_-4px_rgba(24,33,59,0.08)]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="text-xs">
          {materials.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-12 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
                    <Package className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#18213B]">
                    {hasActiveFilters
                      ? 'No materials match your filters'
                      : 'No materials cataloged yet'}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Clear or adjust your filters to inspect other inventory items.'
                      : 'Add construction materials to track site stock levels and deliveries.'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {hasActiveFilters && onClearFilters && (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
                      >
                        Clear Filters
                      </button>
                    )}
                    {onCreateMaterial && (
                      <button
                        type="button"
                        onClick={onCreateMaterial}
                        className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Material</span>
                      </button>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            materials.map((material, index) => {
              const project = projectMap.get(material.projectId)
              const supplier = supplierMap.get(material.supplierId)
              const isMenuOpen = openMenuId === material.id
              const openUpward =
                materials.length >= 3 && index >= materials.length - 2

              const isOut = !material.archived && material.stockStatus === 'Out of Stock'
              const stickyCellBg = material.archived
                ? 'bg-[#F7F9FF] group-hover/row:bg-[#EEF2FA]'
                : isOut
                  ? 'bg-[#FFF8F8] group-hover/row:bg-[#FDF0F0]'
                  : 'bg-white group-hover/row:bg-[#F7F9FF]'
              const rowBg = material.archived
                ? 'bg-[#F7F9FF] opacity-80 hover:bg-[#EEF2FA]'
                : isOut
                  ? 'bg-[#FFF8F8] hover:bg-[#FDF0F0]'
                  : 'bg-white hover:bg-[#F7F9FF]'

              return (
                <tr
                  key={material.id}
                  className={`group/row transition-colors duration-150 ${rowBg}`}
                >
                  <td
                    className={`w-[100px] min-w-[100px] max-w-[100px] whitespace-nowrap border-b border-[#E7ECF3] py-3 pl-3 pr-2 sm:sticky sm:left-0 sm:z-10 ${stickyCellBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(material)}
                      className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                    >
                      {material.id}
                    </button>
                  </td>

                  <td
                    className={`w-[220px] min-w-[210px] max-w-[240px] border-b border-[#E7ECF3] px-3 py-3 sm:sticky sm:left-[100px] sm:z-10 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)] ${stickyCellBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(material)}
                      className="group w-full cursor-pointer text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="line-clamp-2 font-semibold leading-snug text-[#18213B] group-hover:text-[#215DE9]">
                          {material.name}
                        </span>
                        {material.archived && (
                          <span className="rounded-full border border-[#E7ECF3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                            Archived
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 block truncate text-[11px] text-[#64748B]">
                        {material.storageLocation}
                      </span>
                    </button>
                  </td>

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3">
                    <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                      {material.category}
                    </span>
                  </td>

                  {!hideProjectColumn && (
                    <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3">
                      {project ? (
                        onOpenProjectDetails ? (
                          <button
                            type="button"
                            onClick={() => onOpenProjectDetails(project.id)}
                            className="cursor-pointer text-left font-medium text-[#18213B] hover:text-[#215DE9]"
                          >
                            <span className="block">{project.name}</span>
                            <span className="text-[11px] font-normal text-[#64748B]">
                              {project.id}
                            </span>
                          </button>
                        ) : (
                          <div>
                            <span className="block font-medium text-[#18213B]">
                              {project.name}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {project.id}
                            </span>
                          </div>
                        )
                      ) : (
                        <span className="text-[#64748B]">
                          {material.projectId}
                        </span>
                      )}
                    </td>
                  )}

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3 font-semibold text-[#18213B]">
                    {formatQuantity(material.availableQuantity)}
                  </td>

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3 text-[#64748B]">
                    {material.unit}
                  </td>

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3 text-[#64748B]">
                    {formatQuantity(material.reorderLevel)}
                  </td>

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3">
                    <span className="block font-medium text-[#18213B]">
                      {supplier?.name ?? material.supplierId}
                    </span>
                    {supplier && (
                      <span className="text-[11px] text-[#64748B]">
                        {supplier.contactPerson}
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap border-b border-[#E7ECF3] px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STOCK_STATUS_BADGE_CLASS[material.stockStatus]}`}
                    >
                      {material.stockStatus}
                    </span>
                  </td>

                  <td
                    className={`relative w-[76px] min-w-[76px] whitespace-nowrap border-b border-[#E7ECF3] py-3 pl-2 pr-3 text-right sm:sticky sm:right-0 sm:border-l sm:border-l-[#E7ECF3] sm:shadow-[-4px_0_8px_-4px_rgba(24,33,59,0.08)] ${stickyCellBg} ${
                      isMenuOpen ? 'z-40 sm:z-40' : 'z-10 sm:z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === material.id ? null : material.id,
                        )
                      }
                      aria-label={`Actions for ${material.name}`}
                      aria-expanded={isMenuOpen}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F0F4FF] hover:text-[#18213B]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className={`surface-card-elevated absolute right-3 z-30 w-52 rounded-[12px] p-1.5 text-left ${
                          openUpward ? 'bottom-10' : 'top-10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onViewDetails(material)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details & History</span>
                        </button>

                        {!material.archived && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                onRecordStockIn(material)
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-[#F7F9FF]"
                            >
                              <ArrowDownToLine className="h-3.5 w-3.5" />
                              <span>Record Stock In</span>
                            </button>

                            <button
                              type="button"
                              disabled={material.availableQuantity <= 0}
                              onClick={() => {
                                setOpenMenuId(null)
                                onRecordStockOut(material)
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <ArrowUpFromLine className="h-3.5 w-3.5 text-[#64748B]" />
                              <span>Record Usage</span>
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onEditMaterial(material)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                          <span>Edit Material</span>
                        </button>

                        <div className="my-1 border-t border-[#E7ECF3]" />

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onToggleArchiveMaterial(material)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-[#F7F9FF]"
                        >
                          {material.archived ? (
                            <ArchiveRestore className="h-3.5 w-3.5" />
                          ) : (
                            <Archive className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {material.archived
                              ? 'Restore Material'
                              : 'Archive Material'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onDeleteMaterial(material)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Material</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

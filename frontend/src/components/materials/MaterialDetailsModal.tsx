import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Building2,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  User,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import type {
  MaterialWithStock,
  StockTransaction,
  Supplier,
} from '../../types/material'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import {
  formatDisplayDate,
  formatInrExact,
} from '../projects/projectStatusStyles'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import { STOCK_STATUS_BADGE_CLASS, formatQuantity } from './inventoryMath'

interface MaterialDetailsModalProps {
  material: MaterialWithStock | null
  project: Project | null
  supplier: Supplier | null
  transactions: StockTransaction[]
  suppliers: Supplier[]
  tasks: Task[]
  onClose: () => void
  onEdit: (material: MaterialWithStock) => void
  onRecordStockIn: (material: MaterialWithStock) => void
  onRecordStockOut: (material: MaterialWithStock) => void
  onOpenProject?: (projectId: string) => void
}

export function MaterialDetailsModal({
  material,
  project,
  supplier,
  transactions,
  suppliers,
  tasks,
  onClose,
  onEdit,
  onRecordStockIn,
  onRecordStockOut,
  onOpenProject,
}: MaterialDetailsModalProps) {
  useEffect(() => {
    if (!material) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [material, onClose])

  if (!material) return null

  const supplierMap = new Map(suppliers.map((item) => [item.id, item]))
  const taskMap = new Map(tasks.map((item) => [item.id, item]))
  const sortedTransactions = [...transactions].sort((a, b) =>
    b.transactionDate.localeCompare(a.transactionDate),
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-details-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#F0F4FF] px-2.5 py-0.5 text-xs font-semibold text-[#215DE9]">
                {material.id}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STOCK_STATUS_BADGE_CLASS[material.stockStatus]}`}
              >
                {material.stockStatus}
              </span>
              <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                {material.category}
              </span>
            </div>

            <h2
              id="material-details-modal-title"
              className="mt-2 text-base font-semibold text-[#18213B] sm:text-lg"
            >
              {material.name}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
              {project && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#215DE9]" />
                  {onOpenProject ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onOpenProject(project.id)
                      }}
                      className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                    >
                      {project.name} ({project.id})
                    </button>
                  ) : (
                    <span className="font-medium text-[#18213B]">
                      {project.name} ({project.id})
                    </span>
                  )}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{material.storageLocation}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close material details"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Stock Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3">
              <span className="text-[11px] font-medium text-[#64748B]">
                Total Received
              </span>
              <p className="mt-1 text-lg font-semibold text-[#18213B]">
                {formatQuantity(material.totalReceived)}
              </p>
              <span className="text-[11px] text-[#64748B]">
                {material.unit}
              </span>
            </div>

            <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3">
              <span className="text-[11px] font-medium text-[#64748B]">
                Total Used
              </span>
              <p className="mt-1 text-lg font-semibold text-[#18213B]">
                {formatQuantity(material.totalUsed)}
              </p>
              <span className="text-[11px] text-[#64748B]">
                {material.unit}
              </span>
            </div>

            <div className="rounded-xl border border-[#DDE5F7] bg-[#F0F4FF]/70 p-3">
              <span className="text-[11px] font-medium text-[#215DE9]">
                Current Available
              </span>
              <p className="mt-1 text-lg font-bold text-[#18213B]">
                {formatQuantity(material.availableQuantity)}
              </p>
              <span className="text-[11px] text-[#64748B]">
                {material.unit}
              </span>
            </div>

            <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3">
              <span className="text-[11px] font-medium text-[#64748B]">
                Reorder Level
              </span>
              <p className="mt-1 text-lg font-semibold text-[#18213B]">
                {formatQuantity(material.reorderLevel)}
              </p>
              <span className="text-[11px] text-[#64748B]">
                Min {material.unit}
              </span>
            </div>
          </div>

          {/* Description + Supplier Card */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E7ECF3] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#18213B]">
                <Package className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Specification & Storage</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                {material.description}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7ECF3] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#18213B]">
                <User className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Primary Supplier Details</span>
              </div>
              {supplier ? (
                <div className="mt-2 space-y-1 text-xs text-[#64748B]">
                  <p className="font-semibold text-[#18213B]">
                    {supplier.name}
                  </p>
                  <p>Contact: {supplier.contactPerson}</p>
                  <p className="inline-flex items-center gap-1.5">
                    <Phone className="h-3 w-3" />
                    <span>{supplier.phone}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">{supplier.email}</span>
                  </p>
                  <p className="text-[11px]">{supplier.address}</p>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#64748B]">
                  Supplier information unavailable.
                </p>
              )}
            </div>
          </div>

          {/* Chronological Stock Transaction History */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Recent Stock Transactions ({sortedTransactions.length})
            </h3>
            <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#E7ECF3] bg-white">
              <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="text-[10px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-[#F7F9FF]">
                    <th className={`${STICKY_COL1_BASE['112']} py-2 pl-3 pr-2 sm:z-20`}>
                      Date
                    </th>
                    <th
                      className={`w-[100px] min-w-[100px] max-w-[108px] px-2.5 py-2 sm:z-20 ${STICKY_COL2_BASE['112']}`}
                    >
                      Type
                    </th>
                    <th className="px-2.5 py-2">Quantity</th>
                    <th className="px-2.5 py-2">Source / Task</th>
                    <th className="px-2.5 py-2">Notes</th>
                    <th className="py-2 pl-2 pr-3 text-right">By</th>
                  </tr>
                </thead>
                <tbody className="text-xs [&>tr:last-child>td]:border-b-0 [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
                  {sortedTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-6 text-center text-xs text-[#64748B]"
                      >
                        No stock movements recorded yet for this material.
                      </td>
                    </tr>
                  ) : (
                    sortedTransactions.map((trx) => {
                      const trxSupplier = trx.supplierId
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
                            className={`whitespace-nowrap py-2.5 pl-3 pr-2 text-[#18213B] sm:z-10 ${STICKY_COL1_BASE['112']} ${surface.stickyBg}`}
                          >
                            <span className="block font-medium">
                              {formatDisplayDate(trx.transactionDate)}
                            </span>
                            <span className="text-[10px] text-[#64748B]">
                              {trx.id}
                            </span>
                          </td>

                          <td
                            className={`w-[100px] min-w-[100px] max-w-[108px] whitespace-nowrap px-2.5 py-2.5 sm:z-10 ${STICKY_COL2_BASE['112']} ${surface.stickyBg}`}
                          >
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                isIn
                                  ? 'bg-[#63D2A1]/20 text-emerald-800'
                                  : 'bg-[#F0F4FF] text-[#215DE9]'
                              }`}
                            >
                              {isIn ? 'Stock In' : 'Stock Out'}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-2.5 py-2.5 font-semibold">
                            <span
                              className={
                                isIn ? 'text-emerald-700' : 'text-[#18213B]'
                              }
                            >
                              {isIn ? '+' : '-'}
                              {formatQuantity(trx.quantity)} {trx.unit}
                            </span>
                          </td>

                          <td className="px-2.5 py-2.5 text-[11px] text-[#64748B]">
                            {isIn ? (
                              <div>
                                <span className="block font-medium text-[#18213B]">
                                  {trxSupplier?.name ?? 'Supplier delivery'}
                                </span>
                                <span>
                                  {trx.referenceNumber ?? '—'}
                                  {typeof trx.unitPrice === 'number'
                                    ? ` · ${formatInrExact(trx.unitPrice)}/unit`
                                    : ''}
                                </span>
                              </div>
                            ) : relatedTask ? (
                              <div>
                                <span className="block font-medium text-[#18213B]">
                                  {relatedTask.id}
                                </span>
                                <span className="block max-w-[170px] truncate">
                                  {relatedTask.title}
                                </span>
                              </div>
                            ) : (
                              <span>General site consumption</span>
                            )}
                          </td>

                          <td className="max-w-[200px] px-2.5 py-2.5 text-[11px] text-[#64748B]">
                            {trx.notes || '—'}
                          </td>

                          <td className="whitespace-nowrap py-2.5 pl-2 pr-3 text-right text-[11px] font-medium text-[#18213B]">
                            {trx.recordedBy}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {!material.archived && (
              <>
                <button
                  type="button"
                  onClick={() => onRecordStockIn(material)}
                  className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-700"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  <span>Record Stock In</span>
                </button>
                <button
                  type="button"
                  disabled={material.availableQuantity <= 0}
                  onClick={() => onRecordStockOut(material)}
                  className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowUpFromLine className="h-3.5 w-3.5" />
                  <span>Record Usage</span>
                </button>
              </>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(material)}
              className="bw-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Material</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

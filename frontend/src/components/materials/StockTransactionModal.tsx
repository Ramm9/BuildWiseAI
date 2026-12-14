import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Calendar,
  X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type {
  MaterialWithStock,
  StockInFormValues,
  StockOutFormValues,
  StockTransactionType,
  Supplier,
} from '../../types/material'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import { formatInrCompact } from '../projects/projectStatusStyles'
import { STOCK_STATUS_BADGE_CLASS, formatQuantity } from './inventoryMath'

interface StockTransactionModalProps {
  isOpen: boolean
  transactionType: StockTransactionType
  initialMaterial?: MaterialWithStock | null
  fixedProjectId?: string | null
  todayIso: string
  materials: MaterialWithStock[]
  projects: Project[]
  suppliers: Supplier[]
  tasks: Task[]
  onClose: () => void
  onSubmitStockIn: (values: StockInFormValues) => void
  onSubmitStockOut: (values: StockOutFormValues) => void
}

type FormErrors = Partial<
  Record<
    | 'projectId'
    | 'materialId'
    | 'quantity'
    | 'supplierId'
    | 'unitPrice'
    | 'date'
    | 'referenceNumber',
    string
  >
>

interface StockModalBodyProps {
  transactionType: StockTransactionType
  initialMaterial?: MaterialWithStock | null
  fixedProjectId?: string | null
  todayIso: string
  materials: MaterialWithStock[]
  projects: Project[]
  suppliers: Supplier[]
  tasks: Task[]
  onClose: () => void
  onSubmitStockIn: (values: StockInFormValues) => void
  onSubmitStockOut: (values: StockOutFormValues) => void
}

function StockTransactionBody({
  transactionType,
  initialMaterial,
  fixedProjectId,
  todayIso,
  materials,
  projects,
  suppliers,
  tasks,
  onClose,
  onSubmitStockIn,
  onSubmitStockOut,
}: StockModalBodyProps) {
  const activeMaterials = materials.filter((item) => !item.archived)
  const activeProjects = projects.filter((item) => !item.archived)

  const startingProjectId =
    fixedProjectId ??
    initialMaterial?.projectId ??
    activeMaterials[0]?.projectId ??
    activeProjects[0]?.id ??
    ''

  const startingMaterial =
    initialMaterial ??
    activeMaterials.find(
      (item) =>
        item.projectId === startingProjectId &&
        (transactionType === 'stock_in' || item.availableQuantity > 0),
    ) ??
    activeMaterials.find((item) => item.projectId === startingProjectId) ??
    null

  const [projectId, setProjectId] = useState<string>(startingProjectId)
  const [materialId, setMaterialId] = useState<string>(
    startingMaterial?.id ?? '',
  )
  const [quantity, setQuantity] = useState<string>('')
  const [supplierId, setSupplierId] = useState<string>(
    startingMaterial?.supplierId ?? suppliers[0]?.id ?? '',
  )
  const [unitPrice, setUnitPrice] = useState<string>('')
  const [date, setDate] = useState<string>(todayIso)
  const [referenceNumber, setReferenceNumber] = useState<string>('')
  const [relatedTaskId, setRelatedTaskId] = useState<string>('')
  const [notes, setNotes] = useState<string>('')
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const projectMaterials = projectId
    ? activeMaterials.filter((item) => item.projectId === projectId)
    : activeMaterials

  const selectedMaterial =
    activeMaterials.find((item) => item.id === materialId) ?? null

  const projectTasks = tasks.filter((item) => item.projectId === projectId)

  const handleProjectChange = (nextProjectId: string) => {
    setProjectId(nextProjectId)
    const nextProjectMaterials = activeMaterials.filter(
      (item) => item.projectId === nextProjectId,
    )
    const stillValid = nextProjectMaterials.find(
      (item) => item.id === materialId,
    )
    const fallbackMaterial =
      stillValid ??
      nextProjectMaterials.find(
        (item) => transactionType === 'stock_in' || item.availableQuantity > 0,
      ) ??
      nextProjectMaterials[0] ??
      null
    setMaterialId(fallbackMaterial?.id ?? '')
    if (fallbackMaterial) {
      setSupplierId(fallbackMaterial.supplierId)
    }
    setRelatedTaskId('')
    setErrors((prev) => {
      const next = { ...prev }
      delete next.projectId
      delete next.materialId
      return next
    })
  }

  const handleMaterialChange = (nextMaterialId: string) => {
    setMaterialId(nextMaterialId)
    const matched = activeMaterials.find((item) => item.id === nextMaterialId)
    if (matched) {
      if (!fixedProjectId) {
        setProjectId(matched.projectId)
      }
      setSupplierId(matched.supplierId)
    }
    setErrors((prev) => {
      const next = { ...prev }
      delete next.materialId
      delete next.quantity
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}

    if (!projectId) {
      nextErrors.projectId = 'Project selection is required.'
    }

    if (!materialId || !selectedMaterial) {
      nextErrors.materialId = 'Select a valid material for this project.'
    } else if (selectedMaterial.projectId !== projectId) {
      nextErrors.materialId =
        'Selected material does not belong to the chosen project.'
    }

    const parsedQty = Number(quantity)
    if (!quantity.trim()) {
      nextErrors.quantity = 'Quantity is required.'
    } else if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      nextErrors.quantity = 'Quantity must be greater than zero.'
    } else if (
      transactionType === 'stock_out' &&
      selectedMaterial &&
      parsedQty > selectedMaterial.availableQuantity
    ) {
      nextErrors.quantity = `Insufficient stock: only ${formatQuantity(selectedMaterial.availableQuantity)} ${selectedMaterial.unit} available.`
    }

    if (!date) {
      nextErrors.date =
        transactionType === 'stock_in'
          ? 'Delivery date is required.'
          : 'Usage date is required.'
    }

    if (transactionType === 'stock_in') {
      if (!supplierId) {
        nextErrors.supplierId = 'Supplier selection is required.'
      }
      const parsedPrice = Number(unitPrice)
      if (!unitPrice.trim()) {
        nextErrors.unitPrice = 'Unit price is required.'
      } else if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        nextErrors.unitPrice = 'Unit price cannot be negative.'
      }
      if (!referenceNumber.trim()) {
        nextErrors.referenceNumber = 'Invoice or reference number is required.'
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (transactionType === 'stock_in') {
      onSubmitStockIn({
        materialId,
        projectId,
        quantity: quantity.trim(),
        supplierId,
        unitPrice: unitPrice.trim(),
        deliveryDate: date,
        referenceNumber: referenceNumber.trim(),
        notes: notes.trim(),
      })
    } else {
      onSubmitStockOut({
        materialId,
        projectId,
        quantity: quantity.trim(),
        usageDate: date,
        relatedTaskId,
        notes: notes.trim(),
      })
    }
  }

  const parsedQty = Number(quantity)
  const parsedPrice = Number(unitPrice)
  const estimatedLineTotal =
    transactionType === 'stock_in' &&
    Number.isFinite(parsedQty) &&
    parsedQty > 0 &&
    Number.isFinite(parsedPrice) &&
    parsedPrice > 0
      ? parsedQty * parsedPrice
      : 0

  const isStockIn = transactionType === 'stock_in'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-transaction-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isStockIn
                  ? 'bg-[#63D2A1]/20 text-emerald-700'
                  : 'bg-[#F0F4FF] text-[#215DE9]'
              }`}
            >
              {isStockIn ? (
                <ArrowDownToLine className="h-4.5 w-4.5" />
              ) : (
                <ArrowUpFromLine className="h-4.5 w-4.5" />
              )}
            </span>
            <div>
              <h2
                id="stock-transaction-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {isStockIn ? 'Record Stock In' : 'Record Material Usage'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isStockIn
                  ? 'Log received material deliveries and supplier invoice details.'
                  : 'Record site material consumption and link to a work task.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close stock transaction modal"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Project + Material */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="trx-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="trx-project"
                  value={projectId}
                  disabled={Boolean(fixedProjectId) || Boolean(initialMaterial)}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className="bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
                >
                  <option value="">Select project...</option>
                  {activeProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.id})
                    </option>
                  ))}
                </select>
                {errors.projectId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.projectId}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="trx-material"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Material <span className="text-red-500">*</span>
                </label>
                <select
                  id="trx-material"
                  value={materialId}
                  disabled={Boolean(initialMaterial)}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  aria-invalid={Boolean(errors.materialId)}
                  className={`bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
                    errors.materialId
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                >
                  <option value="">
                    {projectMaterials.length > 0
                      ? 'Select material...'
                      : 'No materials in project'}
                  </option>
                  {projectMaterials.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({formatQuantity(item.availableQuantity)}{' '}
                      {item.unit})
                    </option>
                  ))}
                </select>
                {errors.materialId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.materialId}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Live Selected Material Stock Context */}
            {selectedMaterial && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5 text-xs">
                <div>
                  <span className="text-[#64748B]">Current Available: </span>
                  <strong className="font-semibold text-[#18213B]">
                    {formatQuantity(selectedMaterial.availableQuantity)}{' '}
                    {selectedMaterial.unit}
                  </strong>
                  <span className="ml-2 text-[#64748B]">
                    (Min {formatQuantity(selectedMaterial.reorderLevel)}{' '}
                    {selectedMaterial.unit})
                  </span>
                </div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${STOCK_STATUS_BADGE_CLASS[selectedMaterial.stockStatus]}`}
                >
                  {selectedMaterial.stockStatus}
                </span>
              </div>
            )}

            {/* Quantity + Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="trx-quantity"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  {isStockIn ? 'Quantity Received' : 'Quantity Used'}
                  {selectedMaterial ? ` (${selectedMaterial.unit})` : ''}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="trx-quantity"
                  type="number"
                  min="0.01"
                  step="any"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value)
                    if (errors.quantity) {
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.quantity
                        return next
                      })
                    }
                  }}
                  placeholder={
                    selectedMaterial
                      ? `e.g. 50 ${selectedMaterial.unit}`
                      : 'Enter positive quantity'
                  }
                  aria-invalid={Boolean(errors.quantity)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.quantity ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.quantity}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="trx-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#18213B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>
                    {isStockIn ? 'Delivery Date' : 'Usage Date'}{' '}
                    <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="trx-date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value)
                    if (errors.date) {
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.date
                        return next
                      })
                    }
                  }}
                  aria-invalid={Boolean(errors.date)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.date ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.date && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.date}</span>
                  </p>
                )}
              </div>
            </div>

            {isStockIn ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="trx-supplier"
                      className="mb-1.5 block text-xs font-medium text-[#18213B]"
                    >
                      Supplier <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="trx-supplier"
                      value={supplierId}
                      onChange={(e) => setSupplierId(e.target.value)}
                      className="bw-input w-full px-3 py-2 text-xs"
                    >
                      {suppliers.map((sup) => (
                        <option key={sup.id} value={sup.id}>
                          {sup.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="trx-unit-price"
                        className="block text-xs font-medium text-[#18213B]"
                      >
                        Unit Price (INR) <span className="text-red-500">*</span>
                      </label>
                      {estimatedLineTotal > 0 && (
                        <span className="rounded-full bg-[#F0F4FF] px-2 py-0.5 text-[10px] font-semibold text-[#215DE9]">
                          Total {formatInrCompact(estimatedLineTotal)}
                        </span>
                      )}
                    </div>
                    <input
                      id="trx-unit-price"
                      type="number"
                      min="0"
                      step="1"
                      value={unitPrice}
                      onChange={(e) => {
                        setUnitPrice(e.target.value)
                        if (errors.unitPrice) {
                          setErrors((prev) => {
                            const next = { ...prev }
                            delete next.unitPrice
                            return next
                          })
                        }
                      }}
                      placeholder="e.g. 420"
                      aria-invalid={Boolean(errors.unitPrice)}
                      className={`bw-input w-full px-3 py-2 text-xs ${
                        errors.unitPrice
                          ? 'border-red-400 focus:border-red-500'
                          : ''
                      }`}
                    />
                    {errors.unitPrice && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{errors.unitPrice}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="trx-reference"
                    className="mb-1.5 block text-xs font-medium text-[#18213B]"
                  >
                    Invoice / Delivery Reference Number{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="trx-reference"
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => {
                      setReferenceNumber(e.target.value)
                      if (errors.referenceNumber) {
                        setErrors((prev) => {
                          const next = { ...prev }
                          delete next.referenceNumber
                          return next
                        })
                      }
                    }}
                    placeholder="e.g. DC-DBM-1212"
                    aria-invalid={Boolean(errors.referenceNumber)}
                    className={`bw-input w-full px-3 py-2 text-xs ${
                      errors.referenceNumber
                        ? 'border-red-400 focus:border-red-500'
                        : ''
                    }`}
                  />
                  {errors.referenceNumber && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span>{errors.referenceNumber}</span>
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="trx-related-task"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Related Task (optional)
                </label>
                <select
                  id="trx-related-task"
                  value={relatedTaskId}
                  onChange={(e) => setRelatedTaskId(e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  <option value="">No specific task linked (Optional)</option>
                  {projectTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.id} — {task.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="trx-notes"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Notes
              </label>
              <textarea
                id="trx-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isStockIn
                    ? 'Add weighbridge check, batch QA status, or storage shed bay...'
                    : 'Specify floor, zone, or crew receiving issued stock...'
                }
                className="bw-input w-full resize-none px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-5 py-2 text-xs font-medium"
            >
              {isStockIn ? 'Record Stock In' : 'Record Usage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function StockTransactionModal({
  isOpen,
  transactionType,
  initialMaterial,
  fixedProjectId,
  todayIso,
  materials,
  projects,
  suppliers,
  tasks,
  onClose,
  onSubmitStockIn,
  onSubmitStockOut,
}: StockTransactionModalProps) {
  if (!isOpen) return null

  const modalKey = `${transactionType}-${initialMaterial?.id ?? 'any'}-${fixedProjectId ?? 'global'}`

  return (
    <StockTransactionBody
      key={modalKey}
      transactionType={transactionType}
      initialMaterial={initialMaterial}
      fixedProjectId={fixedProjectId}
      todayIso={todayIso}
      materials={materials}
      projects={projects}
      suppliers={suppliers}
      tasks={tasks}
      onClose={onClose}
      onSubmitStockIn={onSubmitStockIn}
      onSubmitStockOut={onSubmitStockOut}
    />
  )
}

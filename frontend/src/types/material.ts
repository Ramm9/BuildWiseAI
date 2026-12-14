export type MaterialCategory =
  | 'Cement'
  | 'Steel'
  | 'Sand & Aggregates'
  | 'Bricks & Blocks'
  | 'Electrical'
  | 'Plumbing'
  | 'Paint & Finishing'
  | 'Equipment'
  | 'Other'

export type UnitOfMeasurement =
  | 'Bags'
  | 'Kilograms'
  | 'Tonnes'
  | 'Cubic metres'
  | 'Pieces'
  | 'Litres'
  | 'Boxes'

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export type StockTransactionType = 'stock_in' | 'stock_out'

export interface Supplier {
  id: string
  name: string
  contactPerson: string
  phone: string
  email: string
  address: string
}

export interface Material {
  id: string
  name: string
  description: string
  category: MaterialCategory
  projectId: string
  unit: UnitOfMeasurement
  reorderLevel: number
  supplierId: string
  storageLocation: string
  archived: boolean
}

export interface StockTransaction {
  id: string
  type: StockTransactionType
  materialId: string
  materialName: string
  unit: UnitOfMeasurement
  projectId: string
  quantity: number
  transactionDate: string
  supplierId?: string
  unitPrice?: number
  referenceNumber?: string
  relatedTaskId?: string
  notes: string
  recordedBy: string
}

export interface MaterialWithStock extends Material {
  totalReceived: number
  totalUsed: number
  availableQuantity: number
  stockStatus: StockStatus
  transactionCount: number
}

export interface MaterialFormValues {
  name: string
  description: string
  category: MaterialCategory
  projectId: string
  unit: UnitOfMeasurement
  reorderLevel: string
  supplierId: string
  storageLocation: string
}

export interface StockInFormValues {
  materialId: string
  projectId: string
  quantity: string
  supplierId: string
  unitPrice: string
  deliveryDate: string
  referenceNumber: string
  notes: string
}

export interface StockOutFormValues {
  materialId: string
  projectId: string
  quantity: string
  usageDate: string
  relatedTaskId: string
  notes: string
}

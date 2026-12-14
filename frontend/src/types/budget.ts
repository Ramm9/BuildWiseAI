export type ExpenseCategory =
  | 'Materials'
  | 'Labour'
  | 'Equipment'
  | 'Transportation'
  | 'Engineering'
  | 'Permits & Approvals'
  | 'Utilities'
  | 'Other'

export type PaymentStatus =
  | 'Paid'
  | 'Pending'
  | 'Partially Paid'
  | 'Overdue'

export type PaymentMethod =
  | 'Bank Transfer'
  | 'NEFT / RTGS'
  | 'Cheque'
  | 'UPI / Digital'
  | 'Corporate Card'
  | 'Cash'

export type BudgetHealthStatus =
  | 'Within Budget'
  | 'Near Limit'
  | 'Over Budget'

export interface Expense {
  id: string
  title: string
  projectId: string
  description: string
  category: ExpenseCategory
  vendorName: string
  amount: number
  expenseDate: string
  dueDate: string
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod
  referenceNumber: string
}

export interface ExpenseFormValues {
  title: string
  projectId: string
  description: string
  category: ExpenseCategory
  vendorName: string
  amount: string
  expenseDate: string
  dueDate: string
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod
  referenceNumber: string
}

export interface BudgetAdjustment {
  id: string
  projectId: string
  projectName: string
  previousBudget: number
  revisedBudget: number
  delta: number
  reason: string
  adjustedAt: string
  adjustedBy: string
}

export interface BudgetAdjustmentFormValues {
  projectId: string
  revisedBudget: string
  reason: string
}

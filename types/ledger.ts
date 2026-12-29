/** Each one is a tab of the Google Sheet, see TABS in scripts/google-sheet/append-only-backup.gs */
export enum LEDGER_TYPE {
  Debt = 'debts',
  DebtPayment = 'debtPayments',
  Wedding = 'weddings',
}

/** Written in the `status` column. An update or a delete is a new row too, the old ones stay in the sheet. */
export enum LEDGER_ACTION {
  Create = 'create',
  Update = 'update',
  Delete = 'delete',
}

export enum PAYMENT_METHOD {
  Cash = 'cash',
  Transfer = 'transfer',
}

export enum GIFT_METHOD {
  Envelope = 'envelope',
  Transfer = 'transfer',
}

/** Computed from the payments, never saved */
export enum DEBT_STATUS {
  Owing = 'owing',
  Partial = 'partial',
  Paid = 'paid',
}

/** One line of the sheet. Every cell is text. */
export type LedgerRow = Record<string, string> & { _id: string; savedAt: string; status: string }

/** Everything the current user has in the sheet, history included */
export type LedgerRows = Record<LEDGER_TYPE, LedgerRow[]>

export type LedgerWrite = {
  type: LEDGER_TYPE
  action: LEDGER_ACTION
  record: Record<string, string> & { _id: string }
}

export type DebtPayment = {
  _id: string
  debtId: string
  date: string
  amount: number
  method: string
}

export type Debt = {
  _id: string
  name: string
  date: string
  amount: number
  note: string
  payments: DebtPayment[]
  paid: number
  remaining: number
  status: DEBT_STATUS
}

export type Wedding = {
  _id: string
  name: string
  date: string
  amount: number
  method: string
}

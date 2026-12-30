import { GIFT_METHOD, LEDGER_TYPE, PAYMENT_METHOD } from '@/types/ledger'

export const LEDGER_ID_PATTERN = /^[\w-]{1,64}$/

const NAME = /^(?=[^]*\S)[^]{1,200}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
// In thousands of VND, see SHEET_AMOUNT_UNIT in utils/ledger.ts
const AMOUNT = /^[1-9]\d{0,11}$/

// Columns of each tab with the text they accept.
// Keep the names in sync with TABS in scripts/google-sheet/append-only-backup.gs
export const LEDGER_SCHEMA: Record<LEDGER_TYPE, Record<string, RegExp>> = {
  [LEDGER_TYPE.Debt]: { name: NAME, date: DATE, amount: AMOUNT, note: /^[^]{0,1000}$/ },
  [LEDGER_TYPE.DebtPayment]: {
    debtId: LEDGER_ID_PATTERN,
    date: DATE,
    amount: AMOUNT,
    method: new RegExp(`^(${Object.values(PAYMENT_METHOD).join('|')})$`),
  },
  [LEDGER_TYPE.Wedding]: {
    name: NAME,
    date: DATE,
    amount: AMOUNT,
    method: new RegExp(`^(${Object.values(GIFT_METHOD).join('|')})$`),
  },
}

// The whole sheet is loaded at once, so it is not read again on every focus
export const LEDGER_STALE_MS = 60000 as number

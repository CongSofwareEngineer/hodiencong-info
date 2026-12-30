import { Debt, DEBT_STATUS, DebtPayment, LEDGER_ACTION, LEDGER_TYPE, LedgerRow, LedgerRows, Wedding } from '@/types/ledger'

// The sheet keeps amounts in thousands: 300 is 300.000đ. Everywhere else in the app they are full VND.
const SHEET_AMOUNT_UNIT = 1000

export const onlyDigits = (value: string) => value.replace(/\D/g, '')

const toAmount = (value: string) => Number(onlyDigits(value)) * SHEET_AMOUNT_UNIT

/** The opposite of toAmount, for a record about to be saved. A delete has no amount. */
export const toSheetRecord = <T extends Record<string, string>>(record: T): T =>
  record.amount ? { ...record, amount: String(Number(record.amount) / SHEET_AMOUNT_UNIT) } : record

/** The sheet keeps the whole history: the newest row of each _id wins, unless it says deleted. */
const getCurrentRows = (rows: LedgerRow[]) => {
  const latest = new Map<string, LedgerRow>()

  rows.forEach((row) => {
    const previous = latest.get(row._id)

    // savedAt and not the position, so sorting the sheet by hand changes nothing
    if (row._id && (!previous || row.savedAt >= previous.savedAt)) latest.set(row._id, row)
  })

  return Array.from(latest.values()).filter((row) => row.status !== LEDGER_ACTION.Delete)
}

const byNewest = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date)

const getStatus = (paid: number, remaining: number) => {
  if (remaining <= 0) return DEBT_STATUS.Paid

  return paid > 0 ? DEBT_STATUS.Partial : DEBT_STATUS.Owing
}

/** Debts with their payments. The ones that are not fully paid come first. */
export const getDebts = (rows: LedgerRows): Debt[] => {
  const paymentsByDebt = new Map<string, DebtPayment[]>()

  getCurrentRows(rows[LEDGER_TYPE.DebtPayment]).forEach(({ _id, debtId, date, amount, method }) => {
    paymentsByDebt.set(debtId, [...(paymentsByDebt.get(debtId) || []), { _id, debtId, date, amount: toAmount(amount), method }])
  })

  return getCurrentRows(rows[LEDGER_TYPE.Debt])
    .map(({ _id, name, date, note, ...row }) => {
      const amount = toAmount(row.amount)
      const payments = (paymentsByDebt.get(_id) || []).sort(byNewest)
      const paid = sumBy(payments, 'amount')
      const remaining = Math.max(amount - paid, 0)

      return { _id, name, date, note, amount, payments, paid, remaining, status: getStatus(paid, remaining) }
    })
    .sort((a, b) => Number(a.status === DEBT_STATUS.Paid) - Number(b.status === DEBT_STATUS.Paid) || byNewest(a, b))
}

export const getWeddings = (rows: LedgerRows): Wedding[] =>
  getCurrentRows(rows[LEDGER_TYPE.Wedding])
    .map(({ _id, name, date, amount, method }) => ({ _id, name, date, amount: toAmount(amount), method }))
    .sort(byNewest)

export const sumBy = <K extends string>(items: Record<K, number>[], key: K) => items.reduce((total, item) => total + item[key], 0)

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()

/** "tuan" finds "Anh Tuấn" */
export const matchesSearch = (search: string, ...values: string[]) => normalize(values.join(' ')).includes(normalize(search.trim()))

export const formatAmount = (value: number | string) => (value === '' ? '' : Number(value).toLocaleString('vi-VN'))

export const formatVnd = (value: number) => `${formatAmount(value)}đ`

/** 2026-12-29 -> 29/12/2026 */
export const formatDate = (date: string) => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('/') : date)

/** yyyy-mm-dd in the time zone of the user */
export const toDateValue = (date: Date) => date.toLocaleDateString('en-CA')

export const getToday = () => toDateValue(new Date())

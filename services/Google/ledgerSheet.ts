import { callScript } from './backupSheet'

import { LedgerRows, LedgerWrite } from '@/types/ledger'

// Server only. Debts and weddings live in the same Google Sheet as the backup, and the sheet is their only storage.
// The Apps Script can read these tabs, but never the Accounts and AccountClouds ones.

export const readLedger = async (userId: string) => {
  const { rows } = await callScript<{ rows: LedgerRows }>({ action: 'read', userId })

  return rows
}

/** Returns the moment written in the sheet, so the browser can rebuild the same row. */
export const appendLedger = async ({ type, action, record }: LedgerWrite, userId: string) => {
  const { savedAt } = await callScript<{ savedAt: string }>({ type, action, userId, records: [record] })

  return savedAt
}

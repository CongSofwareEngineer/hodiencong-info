import { LEDGER_ID_PATTERN, LEDGER_SCHEMA } from '@/constants/ledger'
import { appendLedger, readLedger } from '@/services/Google/ledgerSheet'
import { BackendError, getUserId } from '@/services/RecordProxy'
import { LEDGER_ACTION, LedgerRow, LedgerWrite } from '@/types/ledger'

// Server only, used by /api/ledger. The browser never sends a user id: it comes from the token,
// so nobody can read or write the rows of somebody else.

const requireUserId = async () => {
  const userId = await getUserId()

  if (!userId) throw new BackendError(502)

  return userId
}

/** Keeps only the known columns. Returns null when something is missing or has the wrong shape. */
export const parseLedgerWrite = (body: any): LedgerWrite | null => {
  const { type, action, record } = body || {}

  if (typeof type !== 'string' || !Object.hasOwn(LEDGER_SCHEMA, type)) return null
  if (!Object.values(LEDGER_ACTION).includes(action)) return null
  if (typeof record?._id !== 'string' || !LEDGER_ID_PATTERN.test(record._id)) return null

  const result: LedgerWrite = { type: type as LedgerWrite['type'], action, record: { _id: record._id } }

  // The previous rows of the sheet still have the deleted values
  if (action === LEDGER_ACTION.Delete) return result

  for (const [field, pattern] of Object.entries(LEDGER_SCHEMA[result.type])) {
    const value = record[field] ?? ''

    if (typeof value !== 'string' || !pattern.test(value)) return null

    result.record[field] = value.trim()
  }

  return result
}

export const getLedger = async () => readLedger(await requireUserId())

export const saveLedger = async (write: LedgerWrite): Promise<LedgerRow> => {
  const savedAt = await appendLedger(write, await requireUserId())

  return { ...write.record, savedAt, status: write.action }
}

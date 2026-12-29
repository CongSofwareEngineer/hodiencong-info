import { BACKUP_MAX_CELL_LENGTH, BACKUP_MIN_ENCRYPTED_BYTES, BACKUP_SCHEMA, BACKUP_TIMEOUT_MS } from '@/constants/backup'
import { BACKUP_TYPE, BackupPayload, BackupRecord, BackupResult } from '@/types/backup'

// Server only. The single place that talks to the Google Sheet, reached through services/RecordProxy and ./ledgerSheet.
// It calls the Apps Script in scripts/google-sheet/append-only-backup.gs, which can add rows but never change or delete them.
// Do not share the backup sheet with the service account of ./auth: that would allow edit and delete.

export const isBackupConfigured = () => Boolean(process.env.GOOGLE_BACKUP_SCRIPT_URL && process.env.GOOGLE_BACKUP_SECRET)

/**
 * True when the text has the shape produced by utils/argon2 (base64 of salt + iv + data + tag).
 * Raw hex and base58 private keys are also valid base64, so they are ruled out explicitly.
 */
const isEncrypted = (value: string) => {
  const text = value.trim()

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(text) || text.length % 4 !== 0) return false
  if (/^(0x)?[0-9a-f]+$/i.test(text) || /^[1-9A-HJ-NP-Za-km-z]+$/.test(text)) return false

  return Buffer.from(text, 'base64').length >= BACKUP_MIN_ENCRYPTED_BYTES
}

const toText = (value: unknown) => (value === undefined || value === null ? '' : String(value))

/** Keeps only the known fields, so nothing unexpected is ever sent to Google. */
const pickFields = (type: BACKUP_TYPE, record: BackupRecord) => {
  const result: Record<string, string> = { _id: toText(record._id) }

  BACKUP_SCHEMA[type].fields.forEach((field) => {
    result[field] = toText(record[field])
  })

  if (Object.values(result).some((value) => value.length > BACKUP_MAX_CELL_LENGTH)) throw new Error('A value is too long for one cell')

  return result
}

export const callScript = async <T>(body: Record<string, unknown>) => {
  const response = await fetch(process.env.GOOGLE_BACKUP_SCRIPT_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, secret: process.env.GOOGLE_BACKUP_SECRET }),
    signal: AbortSignal.timeout(BACKUP_TIMEOUT_MS),
    cache: 'no-store',
  })

  // Apps Script always answers 200, and with an HTML page when the deployment is wrong
  const result = await response.json().catch(() => null)

  if (!result?.ok) throw new Error(`Backup script failed: ${result?.error || `unexpected answer (${response.status})`}`)

  return result as T
}

export const appendBackup = async ({ type, action, records, userId }: BackupPayload): Promise<BackupResult> => {
  const rows = records.map((record) => pickFields(type, record))
  const safeRows = rows.filter((row) => BACKUP_SCHEMA[type].encrypted.every((field) => !row[field] || isEncrypted(row[field])))
  const skipped = rows.length - safeRows.length

  if (safeRows.length === 0) return { saved: 0, skipped }

  const { saved } = await callScript<{ saved: number }>({ type, action, userId, records: safeRows })

  if (saved !== safeRows.length) throw new Error(`Backup script saved ${saved} of ${safeRows.length} rows`)

  return { saved, skipped }
}

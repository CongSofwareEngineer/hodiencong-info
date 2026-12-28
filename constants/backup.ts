import { BACKUP_TYPE } from '@/types/backup'

// Fields copied to the backup sheet. `encrypted` ones are refused when they are plain text.
// Keep in sync with TABS in scripts/google-sheet/append-only-backup.gs
export const BACKUP_SCHEMA: Record<BACKUP_TYPE, { fields: string[]; encrypted: string[] }> = {
  [BACKUP_TYPE.Account]: {
    fields: ['name', 'address', 'privateKey', 'seedPhrase'],
    encrypted: ['privateKey', 'seedPhrase'],
  },
  [BACKUP_TYPE.AccountCloud]: {
    fields: ['nameApp', 'userName', 'password', 'pinCode', 'stk', 'pinCodeBackup', 'type'],
    encrypted: ['password', 'pinCode', 'pinCodeBackup'],
  },
}

// Records per request, same limit as MAX_ROWS in the Apps Script
export const BACKUP_MAX_RECORDS = 100 as number

// Google Sheets refuses cells above 50 000 characters
export const BACKUP_MAX_CELL_LENGTH = 50000 as number

// Apps Script can need several seconds to wake up
export const BACKUP_TIMEOUT_MS = 40000 as number
export const BACKUP_AUTH_TIMEOUT_MS = 15000 as number

// Backup warnings stay longer than normal toasts so they are not missed
export const BACKUP_TOAST_MS = 10000 as number

// salt (32) + iv (12) + tag (16) + at least 1 byte of data, see utils/argon2
export const BACKUP_MIN_ENCRYPTED_BYTES = 61 as number

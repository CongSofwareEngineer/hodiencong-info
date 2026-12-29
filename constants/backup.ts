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
    // On purpose: only Account data has to be encrypted
    encrypted: [],
  },
}

// Backend route of each type
export const BACKUP_BACKEND_ROUTER: Record<BACKUP_TYPE, string> = {
  [BACKUP_TYPE.Account]: '/account',
  [BACKUP_TYPE.AccountCloud]: '/account-cloud',
}

// Records per call, same limit as MAX_ROWS in the Apps Script
export const BACKUP_MAX_RECORDS = 500 as number

// Google Sheets refuses cells above 50 000 characters
export const BACKUP_MAX_CELL_LENGTH = 50000 as number

// One proxy request waits for the backend, then for the sheet. Together they must stay
// below `maxDuration` (60s) of the /api/records routes.
export const BACKUP_BACKEND_TIMEOUT_MS = 35000 as number
export const BACKUP_TIMEOUT_MS = 20000 as number

// Backup warnings stay longer than normal toasts so they are not missed
export const BACKUP_TOAST_MS = 10000 as number

// salt (32) + iv (12) + tag (16) + at least 1 byte of data, see utils/argon2
export const BACKUP_MIN_ENCRYPTED_BYTES = 61 as number

import fetchConfig from '@/config/fetchConfig'
import { PAGE_SIZE_LIMIT, REQUEST_TYPE } from '@/constants/app'
import { BACKUP_BACKEND_ROUTER, BACKUP_BACKEND_TIMEOUT_MS, BACKUP_MAX_RECORDS } from '@/constants/backup'
import { appendBackup, isBackupConfigured } from '@/services/Google/backupSheet'
import {
  BACKUP_ACTION,
  BACKUP_STATUS,
  BACKUP_TYPE,
  BackupAllResult,
  BackupPayload,
  BackupRecord,
  BackupResult,
  RecordWriteResult,
} from '@/types/backup'

// Server only, used by /api/records/*. Saves to the backend first, then to the backup sheet.

/** The backend refused or did not answer: nothing was sent to the backup. */
export class BackendError extends Error {
  constructor(public status: number) {
    super(`Backend answered ${status}`)
  }
}

/** Calls the backend with the token cookie of the current request. */
const callBackend = async (url: string, method: REQUEST_TYPE, body?: unknown) => {
  const res = await fetchConfig({ url, method, body, timeOut: BACKUP_BACKEND_TIMEOUT_MS })

  if (res.error) throw new BackendError(res.status || 502)

  return res.data
}

export const getUserId = async () => {
  const user = await callBackend('/user/info-me', REQUEST_TYPE.POST)

  return String(user?._id || user?.id || '')
}

/** Never throws: at this point the record is already saved, only the copy can be missing. */
const backupOne = async (payload: BackupPayload): Promise<BACKUP_STATUS> => {
  if (!isBackupConfigured()) return BACKUP_STATUS.NotConfigured

  try {
    const { skipped } = await appendBackup(payload)

    return skipped > 0 ? BACKUP_STATUS.NotEncrypted : BACKUP_STATUS.Ok
  } catch (error) {
    // The message never contains record values
    console.error('[backup]', error instanceof Error ? error.message : error)

    return BACKUP_STATUS.Failed
  }
}

const WRITE = {
  [BACKUP_ACTION.Create]: { method: REQUEST_TYPE.POST, path: () => '/create' },
  [BACKUP_ACTION.Update]: { method: REQUEST_TYPE.PUT, path: (id: string) => `/update/${id}` },
  [BACKUP_ACTION.Delete]: { method: REQUEST_TYPE.DELETE, path: (id: string) => `/delete/${id}` },
}

export const writeRecord = async (type: BACKUP_TYPE, action: keyof typeof WRITE, body: BackupRecord = {}, id = ''): Promise<RecordWriteResult> => {
  const { method, path } = WRITE[action]
  const isDelete = action === BACKUP_ACTION.Delete

  const [record, userId] = await Promise.all([
    callBackend(`${BACKUP_BACKEND_ROUTER[type]}${path(id)}`, method, isDelete ? undefined : body),
    // Only labels the backup row, so it must not block the write
    getUserId().catch(() => ''),
  ])

  const backup = await backupOne({ type, action, userId, records: [{ ...body, _id: id || record?._id }] })

  return { record: record ?? null, backup }
}

/** Reads every page. Throws instead of returning a partial list, so a backup is never reported as complete by mistake. */
const getAllRecords = async (type: BACKUP_TYPE) => {
  const records = new Map<string, BackupRecord>()
  let total = 0
  let page = 1
  let hasNext = true

  while (hasNext) {
    const result = await callBackend(`${BACKUP_BACKEND_ROUTER[type]}/all?page=${page}&limit=${PAGE_SIZE_LIMIT}`, REQUEST_TYPE.GET)
    const items: BackupRecord[] = result?.data

    if (!Array.isArray(items)) throw new Error('Unexpected record list')

    items.forEach((item, index) => records.set(item._id || `${page}-${index}`, item))

    total = result.pagination?.total ?? 0
    hasNext = items.length > 0 && (result.pagination ? page < result.pagination.totalPages : items.length === PAGE_SIZE_LIMIT)
    page++
  }

  if (records.size < total) throw new Error(`Read ${records.size} of ${total} records`)

  return Array.from(records.values())
}

export const backupAllRecords = async (type: BACKUP_TYPE): Promise<BackupAllResult> => {
  // First, so an expired session is refused before anything else
  const userId = await getUserId()
  const result: BackupResult = { saved: 0, skipped: 0 }

  if (!isBackupConfigured()) return { ...result, backup: BACKUP_STATUS.NotConfigured }

  const records = await getAllRecords(type)

  for (let start = 0; start < records.length; start += BACKUP_MAX_RECORDS) {
    const { saved, skipped } = await appendBackup({
      type,
      action: BACKUP_ACTION.Snapshot,
      userId,
      records: records.slice(start, start + BACKUP_MAX_RECORDS),
    })

    result.saved += saved
    result.skipped += skipped
  }

  return { ...result, backup: result.skipped > 0 ? BACKUP_STATUS.NotEncrypted : BACKUP_STATUS.Ok }
}

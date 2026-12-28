import AccountAPI from './Account'
import AccountCloudAPI from './AccountCloud'

import { PAGE_SIZE_LIMIT } from '@/constants/app'
import { BACKUP_MAX_RECORDS } from '@/constants/backup'
import { BACKUP_ACTION, BACKUP_ERROR, BACKUP_TYPE, BackupPayload, BackupRecord, BackupResult } from '@/types/backup'

// Client side wrapper. Everything goes to our own /api/backup, never to Google directly.
const append = async (payload: BackupPayload, keepalive = false): Promise<BackupResult> => {
  const response = await fetch('/api/backup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive,
  })

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.data) throw new Error(result?.error || BACKUP_ERROR.Failed)

  return result.data
}

const getPage = (type: BACKUP_TYPE, page: number) => {
  const query = { page, limit: PAGE_SIZE_LIMIT }

  return type === BACKUP_TYPE.Account
    ? AccountAPI.getByPagination<BackupRecord[]>('/all', query)
    : AccountCloudAPI.getByPagination<BackupRecord[]>('/all', query)
}

/** Reads every page. Throws instead of returning a partial list, so a backup is never reported as complete by mistake. */
const getAllRecords = async (type: BACKUP_TYPE) => {
  const records = new Map<string, BackupRecord>()
  let total = 0
  let page = 1
  let hasNext = true

  while (hasNext) {
    const res = await getPage(type, page)
    const items = res?.data?.data

    if (res?.error || !Array.isArray(items)) throw new Error(BACKUP_ERROR.Failed)

    items.forEach((item, index) => records.set(item._id || `${page}-${index}`, item))

    const pagination = res.data.pagination

    total = pagination?.total ?? 0
    hasNext = items.length > 0 && (pagination ? page < pagination.totalPages : items.length === PAGE_SIZE_LIMIT)
    page++
  }

  if (records.size < total) throw new Error(BACKUP_ERROR.Failed)

  return Array.from(records.values())
}

class BackupAPI {
  /** `keepalive` lets the request finish even when the tab is closed right after saving */
  static appendRecord = (type: BACKUP_TYPE, action: BACKUP_ACTION, record: BackupRecord) => append({ type, action, records: [record] }, true)

  static appendAll = async (type: BACKUP_TYPE): Promise<BackupResult> => {
    const records = await getAllRecords(type)
    const result: BackupResult = { saved: 0, skipped: 0 }

    for (let start = 0; start < records.length; start += BACKUP_MAX_RECORDS) {
      const { saved, skipped } = await append({
        type,
        action: BACKUP_ACTION.Snapshot,
        records: records.slice(start, start + BACKUP_MAX_RECORDS),
      })

      result.saved += saved
      result.skipped += skipped
    }

    return result
  }
}

export default BackupAPI

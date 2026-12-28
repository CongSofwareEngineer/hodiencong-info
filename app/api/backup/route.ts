import { NextRequest } from 'next/server'

import fetchConfig from '@/config/fetchConfig'
import { REQUEST_TYPE } from '@/constants/app'
import { BACKUP_AUTH_TIMEOUT_MS, BACKUP_MAX_RECORDS } from '@/constants/backup'
import { appendBackup, isBackupConfigured } from '@/services/Google/backupSheet'
import { BACKUP_ACTION, BACKUP_ERROR, BACKUP_TYPE, BackupPayload } from '@/types/backup'
import { guardApi, jsonResponse } from '@/utils/apiGuard'

// Only POST exists: the backup can be extended, never read, changed or removed from the web.
export const runtime = 'nodejs'
export const maxDuration = 60

/** Asks the backend who owns the access token cookie. */
const getUserId = async () => {
  const res = await fetchConfig({ url: '/user/info-me', method: REQUEST_TYPE.POST, timeOut: BACKUP_AUTH_TIMEOUT_MS })

  return String(res?.data?._id || res?.data?.id || '')
}

const isRecord = (value: unknown) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const isValidPayload = (body: any): body is BackupPayload =>
  Object.values(BACKUP_TYPE).includes(body?.type) &&
  Object.values(BACKUP_ACTION).includes(body?.action) &&
  Array.isArray(body?.records) &&
  body.records.length > 0 &&
  body.records.length <= BACKUP_MAX_RECORDS &&
  body.records.every(isRecord)

export async function POST(req: NextRequest) {
  const blocked = guardApi(req)

  if (blocked) return blocked

  try {
    const userId = await getUserId()

    if (!userId) return jsonResponse({ error: BACKUP_ERROR.Unauthorized }, 401)
    if (!isBackupConfigured()) return jsonResponse({ error: BACKUP_ERROR.NotConfigured }, 503)

    const body = await req.json().catch(() => null)

    if (!isValidPayload(body)) return jsonResponse({ error: BACKUP_ERROR.InvalidRequest }, 400)

    const { type, action, records } = body

    return jsonResponse({ data: await appendBackup({ type, action, records, userId }) })
  } catch (error) {
    // The message never contains record values
    console.error('[backup]', error instanceof Error ? error.message : error)

    return jsonResponse({ error: BACKUP_ERROR.Failed }, 500)
  }
}

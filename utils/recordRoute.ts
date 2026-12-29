import { NextRequest } from 'next/server'

import { BackendError } from '@/services/RecordProxy'
import { BACKUP_TYPE } from '@/types/backup'
import { guardApi, jsonResponse } from '@/utils/apiGuard'

export type RecordRouteContext = { params: Promise<{ type: string }> }

const isBackupType = (type: string): type is BACKUP_TYPE => Object.values(BACKUP_TYPE).includes(type as BACKUP_TYPE)

/** Shared steps of the /api/records routes: origin check, type check, error shape. */
export const handleRecordRoute = async (
  req: NextRequest,
  { params }: RecordRouteContext,
  action: (type: BACKUP_TYPE) => Promise<Response>
): Promise<Response> => {
  const blocked = guardApi(req)

  if (blocked) return blocked

  const { type } = await params

  if (!isBackupType(type)) return jsonResponse({ error: 'Not found' }, 404)

  try {
    return await action(type)
  } catch (error) {
    // Keeps the backend status: a 401 makes the browser refresh its token and retry
    if (error instanceof BackendError) return jsonResponse({ error: 'Request refused' }, error.status)

    console.error('[records]', error instanceof Error ? error.message : error)

    return jsonResponse({ error: 'Unexpected error' }, 500)
  }
}

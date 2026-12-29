import { NextRequest } from 'next/server'

import { BackendError } from '@/services/RecordProxy'
import { BACKUP_TYPE } from '@/types/backup'
import { guardApi, jsonResponse } from '@/utils/apiGuard'

export type RecordRouteContext = { params: Promise<{ type: string }> }

const isBackupType = (type: string): type is BACKUP_TYPE => Object.values(BACKUP_TYPE).includes(type as BACKUP_TYPE)

/** Shared steps of the routes that need a logged in user: origin check, error shape. */
export const handleApiRoute = async (req: NextRequest, action: () => Promise<Response>): Promise<Response> => {
  const blocked = guardApi(req)

  if (blocked) return blocked

  try {
    return await action()
  } catch (error) {
    // Keeps the backend status: a 401 makes the browser refresh its token and retry
    if (error instanceof BackendError) return jsonResponse({ error: 'Request refused' }, error.status)

    console.error(`[${req.nextUrl.pathname}]`, error instanceof Error ? error.message : error)

    return jsonResponse({ error: 'Unexpected error' }, 500)
  }
}

/** handleApiRoute, plus the type check of the /api/records routes. */
export const handleRecordRoute = (req: NextRequest, { params }: RecordRouteContext, action: (type: BACKUP_TYPE) => Promise<Response>) =>
  handleApiRoute(req, async () => {
    const { type } = await params

    return isBackupType(type) ? action(type) : jsonResponse({ error: 'Not found' }, 404)
  })

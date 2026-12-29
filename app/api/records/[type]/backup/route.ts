import { NextRequest } from 'next/server'

import { backupAllRecords } from '@/services/RecordProxy'
import { jsonResponse } from '@/utils/apiGuard'
import { handleRecordRoute, RecordRouteContext } from '@/utils/recordRoute'

// The server reads the records itself, so the browser cannot choose what is written to the backup.
export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest, context: RecordRouteContext) {
  return handleRecordRoute(req, context, async (type) => jsonResponse({ data: await backupAllRecords(type) }))
}

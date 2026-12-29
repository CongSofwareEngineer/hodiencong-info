import { NextRequest } from 'next/server'

import { writeRecord } from '@/services/RecordProxy'
import { BACKUP_ACTION } from '@/types/backup'
import { jsonResponse } from '@/utils/apiGuard'
import { handleRecordRoute, RecordRouteContext } from '@/utils/recordRoute'

// The browser sends one request here. The backend and the backup are called from the server.
export const runtime = 'nodejs'
export const maxDuration = 60

const badRequest = () => jsonResponse({ error: 'Invalid request' }, 400)

const readBody = async (req: NextRequest) => {
  const body = await req.json().catch(() => null)

  return body && typeof body === 'object' && !Array.isArray(body) ? body : null
}

/** The id becomes part of a backend URL, so nothing that could change the path is accepted. */
const readId = (req: NextRequest) => {
  const id = req.nextUrl.searchParams.get('id') || ''

  return /^[\w-]+$/.test(id) ? id : ''
}

export async function POST(req: NextRequest, context: RecordRouteContext) {
  return handleRecordRoute(req, context, async (type) => {
    const body = await readBody(req)

    if (!body) return badRequest()

    return jsonResponse({ data: await writeRecord(type, BACKUP_ACTION.Create, body) })
  })
}

export async function PUT(req: NextRequest, context: RecordRouteContext) {
  return handleRecordRoute(req, context, async (type) => {
    const id = readId(req)
    const body = await readBody(req)

    if (!id || !body) return badRequest()

    return jsonResponse({ data: await writeRecord(type, BACKUP_ACTION.Update, body, id) })
  })
}

export async function DELETE(req: NextRequest, context: RecordRouteContext) {
  return handleRecordRoute(req, context, async (type) => {
    const id = readId(req)

    if (!id) return badRequest()

    return jsonResponse({ data: await writeRecord(type, BACKUP_ACTION.Delete, undefined, id) })
  })
}

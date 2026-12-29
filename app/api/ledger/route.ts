import { NextRequest } from 'next/server'

import { isBackupConfigured } from '@/services/Google/backupSheet'
import { getLedger, parseLedgerWrite, saveLedger } from '@/services/Ledger'
import { jsonResponse } from '@/utils/apiGuard'
import { handleApiRoute } from '@/utils/recordRoute'

// GET returns every row of the user and POST adds one row. The browser does the rest.
export const runtime = 'nodejs'
export const maxDuration = 60

const notConfigured = () => jsonResponse({ error: 'Google Sheet is not configured' }, 503)

export async function GET(req: NextRequest) {
  return handleApiRoute(req, async () => {
    if (!isBackupConfigured()) return notConfigured()

    return jsonResponse({ data: await getLedger() })
  })
}

export async function POST(req: NextRequest) {
  return handleApiRoute(req, async () => {
    if (!isBackupConfigured()) return notConfigured()

    const write = parseLedgerWrite(await req.json().catch(() => null))

    if (!write) return jsonResponse({ error: 'Invalid request' }, 400)

    return jsonResponse({ data: await saveLedger(write) })
  })
}

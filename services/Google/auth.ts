import { JWT } from 'google-auth-library'

import { GOOGLE_SCOPES, GOOGLE_TIMEOUT_MS } from '@/constants/economy'

// Server only: uses the service account key, never import this from the browser
let authClient: JWT | null = null

export const isGoogleConfigured = () => Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY)

// Reuse one client so the access token stays cached between requests
const getAuthClient = () => {
  authClient ??= new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    // Hosting env vars usually store line breaks as a literal "\n"
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: GOOGLE_SCOPES.split(' '),
  })

  return authClient
}

export const getAccessToken = async () => {
  if (!isGoogleConfigured()) throw new Error('GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY are not set')

  const { token } = await getAuthClient().getAccessToken()

  if (!token) throw new Error('Google access token is empty')

  return token
}

/** Single place every Sheets / Docs call goes through: auth header, timeout, error shape. */
export const googleFetch = async (url: string, init: RequestInit = {}) => {
  const token = await getAccessToken()

  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
    cache: 'no-store',
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(result?.error?.message || `Google API request failed (${response.status})`)
  }

  return result
}

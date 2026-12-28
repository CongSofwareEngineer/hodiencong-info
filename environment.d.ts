interface EnvironmentVariables {
  readonly NEXT_PUBLIC_KEY_SALT: string
  readonly NEXT_PUBLIC_API_APP: string
  readonly NEXT_PUBLIC_ENV: string
  readonly NEXT_PUBLIC_BUILD: string
  readonly ARGON2_MEMORY_COST: number
  readonly ARGON2_TIME_COST: number

  // Economy page: Google service account, server only. Any one missing = read only page.
  readonly GOOGLE_SERVICE_ACCOUNT_EMAIL?: string
  readonly GOOGLE_PRIVATE_KEY?: string
  // Optional overrides, default to the ids in @/constants/economy
  readonly GOOGLE_ECONOMY_SHEET_ID?: string
  readonly GOOGLE_ECONOMY_DOC_ID?: string

  // Accounts backup: append-only Apps Script, server only
  readonly GOOGLE_BACKUP_SCRIPT_URL?: string
  readonly GOOGLE_BACKUP_SECRET?: string
}

declare namespace NodeJS {
  interface ProcessEnv extends EnvironmentVariables {}
}

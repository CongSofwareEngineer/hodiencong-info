export enum BACKUP_TYPE {
  Account = 'accounts',
  AccountCloud = 'accountClouds',
}

export enum BACKUP_ACTION {
  Create = 'create',
  Update = 'update',
  Delete = 'delete',
  Snapshot = 'snapshot',
}

export enum BACKUP_ERROR {
  Unauthorized = 'unauthorized',
  NotConfigured = 'not_configured',
  InvalidRequest = 'invalid_request',
  NotEncrypted = 'not_encrypted',
  Failed = 'failed',
}

export type BackupRecord = Record<string, unknown> & { _id?: string }

export type BackupPayload = {
  type: BACKUP_TYPE
  action: BACKUP_ACTION
  records: BackupRecord[]
}

/** `skipped`: records refused because a sensitive field was not encrypted */
export type BackupResult = {
  saved: number
  skipped: number
}

/** Also the `[type]` segment of /api/records/[type] */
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

/** The only thing the browser learns about the backup */
export enum BACKUP_STATUS {
  Ok = 'ok',
  NotConfigured = 'not_configured',
  NotEncrypted = 'not_encrypted',
  Failed = 'failed',
}

export type BackupRecord = Record<string, unknown> & { _id?: string }

export type BackupPayload = {
  type: BACKUP_TYPE
  action: BACKUP_ACTION
  records: BackupRecord[]
  userId: string
}

/** `skipped`: records refused because a sensitive field was not encrypted */
export type BackupResult = {
  saved: number
  skipped: number
}

/** Answer of POST / PUT / DELETE /api/records/[type] */
export type RecordWriteResult<T = unknown> = {
  record: T
  backup: BACKUP_STATUS
}

/** Answer of POST /api/records/[type]/backup */
export type BackupAllResult = BackupResult & { backup: BACKUP_STATUS }

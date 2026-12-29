import BaseAPI from './BaseAPI'

import { ResponseType } from '@/config/fetchConfig'
import { REQUEST_TYPE } from '@/constants/app'
import { BACKUP_STATUS, BACKUP_TYPE, BackupAllResult, RecordWriteResult } from '@/types/backup'

type WriteResponse<R> = ResponseType<R> & { backup?: BACKUP_STATUS }

/**
 * Reads go to the backend as usual. Writes go to /api/records/[type], where the server
 * saves to the backend and to the backup in one request.
 */
abstract class RecordAPI<T, F> extends BaseAPI<T, F> {
  abstract type: BACKUP_TYPE

  private async write<R = T>(method: REQUEST_TYPE, body?: Partial<T>, id?: string): Promise<WriteResponse<R>> {
    const query = id === undefined ? '' : `?id=${encodeURIComponent(id)}`
    const res = await this.request<RecordWriteResult<R> | null>(method, `/api/records/${this.type}${query}`, body)

    return { ...res, data: res?.data?.record as R, backup: res?.data?.backup }
  }

  create(body: Partial<T>) {
    return this.write(REQUEST_TYPE.POST, body)
  }

  update(id: string = '', body: Partial<T>) {
    return this.write(REQUEST_TYPE.PUT, body, id)
  }

  delete<R = T>(id: string) {
    return this.write<R>(REQUEST_TYPE.DELETE, undefined, id)
  }

  backupAll() {
    return this.request<BackupAllResult | null>(REQUEST_TYPE.POST, `/api/records/${this.type}/backup`)
  }
}

export default RecordAPI

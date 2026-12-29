import BaseAPI from './BaseAPI'

import { REQUEST_TYPE } from '@/constants/app'
import { LedgerRow, LedgerRows, LedgerWrite } from '@/types/ledger'

/** Debts and weddings. Only talks to our own /api/ledger, the backend knows nothing about them. */
class LedgerService extends BaseAPI<LedgerRow, any> {
  getAll() {
    return this.request<LedgerRows | null>(REQUEST_TYPE.GET, '/api/ledger')
  }

  save(body: LedgerWrite) {
    return this.request<LedgerRow | null>(REQUEST_TYPE.POST, '/api/ledger', body)
  }
}

const LedgerAPI = new LedgerService()

export default LedgerAPI

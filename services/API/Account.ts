import { Account } from '../ClientApi/type'

import RecordAPI from './RecordAPI'

import { BACKUP_TYPE } from '@/types/backup'

class AccountService extends RecordAPI<Account, any> {
  router = '/account'
  type = BACKUP_TYPE.Account
}
const AccountAPI = new AccountService()

export default AccountAPI

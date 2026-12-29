import { AccountCloud } from '../ClientApi/type'

import RecordAPI from './RecordAPI'

import { BACKUP_TYPE } from '@/types/backup'

class AccountCloudService extends RecordAPI<AccountCloud, any> {
  router = '/account-cloud'
  type = BACKUP_TYPE.AccountCloud
}
const AccountCloudAPI = new AccountCloudService()

export default AccountCloudAPI

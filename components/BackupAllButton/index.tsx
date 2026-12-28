'use client'

import useBackupSheet from '@/hooks/useBackupSheet'
import useLanguage from '@/hooks/useLanguage'
import { BACKUP_TYPE } from '@/types/backup'

const BackupAllButton = ({ type }: { type: BACKUP_TYPE }) => {
  const { translate } = useLanguage()
  const { backupAll, isBackingUp } = useBackupSheet(type)

  return (
    <button className='btn btn-outline btn-sm rounded-xl' disabled={isBackingUp} onClick={backupAll} type='button'>
      {isBackingUp && <span className='loading loading-spinner loading-sm' />}
      {translate('backup.list.button')}
    </button>
  )
}

export default BackupAllButton

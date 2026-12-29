'use client'

import useBackup, { BackupApi } from '@/hooks/useBackup'
import useLanguage from '@/hooks/useLanguage'

const BackupAllButton = ({ api }: { api: BackupApi }) => {
  const { translate } = useLanguage()
  const { backupAll, isBackingUp } = useBackup(api)

  return (
    <button className='btn btn-outline btn-sm rounded-xl' disabled={isBackingUp} onClick={backupAll} type='button'>
      {isBackingUp && <span className='loading loading-spinner loading-sm' />}
      {translate('backup.list.button')}
    </button>
  )
}

export default BackupAllButton

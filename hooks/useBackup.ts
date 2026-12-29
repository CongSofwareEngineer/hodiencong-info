import { useState } from 'react'

import { BACKUP_TOAST_MS } from '@/constants/backup'
import useLanguage from '@/hooks/useLanguage'
import BackupAPI from '@/services/API/Backup'
import { BACKUP_ACTION, BACKUP_ERROR, BACKUP_TYPE, BackupRecord } from '@/types/backup'
import { showNotificationError, showNotificationSuccess } from '@/utils/notification'

/** Copies saved records to the backup Google Sheet and warns when a copy is missing. */
const useBackupSheet = (type: BACKUP_TYPE) => {
  const { translate } = useLanguage()
  const [isBackingUp, setIsBackingUp] = useState(false)

  const showError = (error: unknown) => {
    const code = error instanceof Error ? error.message : ''
    const options = { timeout: BACKUP_TOAST_MS }

    if (code === BACKUP_ERROR.NotEncrypted) return showNotificationError(translate('backup.notification.notEncrypted'), options)
    if (code === BACKUP_ERROR.NotConfigured) return showNotificationError(translate('backup.notification.notConfigured'), options)

    return showNotificationError(translate('backup.notification.failed'), options)
  }

  /** Call only after the database accepted the change. Never throws: the change itself is already saved. */
  const backupRecord = async (action: BACKUP_ACTION, record: BackupRecord) => {
    try {
      const { skipped } = await BackupAPI.appendRecord(type, action, record)

      if (skipped > 0) throw new Error(BACKUP_ERROR.NotEncrypted)
    } catch (error) {
      showError(error)
    }
  }

  const backupAll = async () => {
    setIsBackingUp(true)

    try {
      const { saved, skipped } = await BackupAPI.appendAll(type)

      if (skipped > 0) {
        showNotificationError(translate('backup.notification.partial', { saved, skipped }), { timeout: BACKUP_TOAST_MS })
      } else {
        showNotificationSuccess(translate('backup.notification.success', { saved }))
      }
    } catch (error) {
      showError(error)
    } finally {
      setIsBackingUp(false)
    }
  }

  return { backupRecord, backupAll, isBackingUp }
}

export default useBackupSheet

import { useState } from 'react'

import { ResponseType } from '@/config/fetchConfig'
import { BACKUP_TOAST_MS } from '@/constants/backup'
import useLanguage from '@/hooks/useLanguage'
import { BACKUP_STATUS, BackupAllResult } from '@/types/backup'
import { showNotificationError, showNotificationSuccess } from '@/utils/notification'

export type BackupApi = { backupAll: () => Promise<ResponseType<BackupAllResult | null>> }

/** Shows the backup status that the server returns with every saved change. */
const useBackup = (api: BackupApi) => {
  const { translate } = useLanguage()
  const [isBackingUp, setIsBackingUp] = useState(false)

  const showError = (message: string) => showNotificationError(message, { timeout: BACKUP_TOAST_MS })

  const warnIfNotBackedUp = (status: BACKUP_STATUS = BACKUP_STATUS.Failed) => {
    if (status === BACKUP_STATUS.Ok) return
    if (status === BACKUP_STATUS.NotEncrypted) return showError(translate('backup.notification.notEncrypted'))
    if (status === BACKUP_STATUS.NotConfigured) return showError(translate('backup.notification.notConfigured'))

    showError(translate('backup.notification.failed'))
  }

  const backupAll = async () => {
    setIsBackingUp(true)

    try {
      const { data } = await api.backupAll()

      if (data?.backup === BACKUP_STATUS.Ok) {
        showNotificationSuccess(translate('backup.notification.success', { saved: data.saved }))
      } else if (data?.backup === BACKUP_STATUS.NotEncrypted) {
        showError(translate('backup.notification.partial', { saved: data.saved, skipped: data.skipped }))
      } else {
        warnIfNotBackedUp(data?.backup)
      }
    } catch {
      warnIfNotBackedUp()
    } finally {
      setIsBackingUp(false)
    }
  }

  return { warnIfNotBackedUp, backupAll, isBackingUp }
}

export default useBackup

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

import { LEDGER_STALE_MS } from '@/constants/ledger'
import { QUERY_KEY } from '@/constants/reactQuery'
import useLanguage from '@/hooks/useLanguage'
import useUser from '@/hooks/useUser'
import LedgerAPI from '@/services/API/Ledger'
import { LEDGER_ACTION, LedgerRows, LedgerWrite } from '@/types/ledger'
import { getDebts, getWeddings, toSheetRecord } from '@/utils/ledger'
import { showNotificationError, showNotificationSuccess } from '@/utils/notification'

/** Loads every row once. Debts, payments, totals and filters are all computed in the browser. */
const useLedger = () => {
  const { user } = useUser()
  const { translate } = useLanguage()
  const queryClient = useQueryClient()
  const [isSaving, setIsSaving] = useState(false)
  // Another account in the same tab must not see the cached rows
  const queryKey = [QUERY_KEY.Ledger, user?._id || user?.id]

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    staleTime: LEDGER_STALE_MS,
    queryFn: async () => {
      const res = await LedgerAPI.getAll()

      // A failed request resolves with `error`. Without this it would look like an empty list.
      if (res?.error || !res?.data) throw new Error('Ledger not loaded')

      return res.data
    },
  })

  const debts = useMemo(() => (data ? getDebts(data) : []), [data])
  const weddings = useMemo(() => (data ? getWeddings(data) : []), [data])

  /** Adds one row to the sheet, then the same row to the cache. Returns false when it was not saved. */
  const save = async (write: LedgerWrite) => {
    const isDelete = write.action === LEDGER_ACTION.Delete

    setIsSaving(true)

    try {
      const res = await LedgerAPI.save({ ...write, record: toSheetRecord(write.record) })
      const row = res?.data

      if (res?.error || !row) throw new Error('Ledger not saved')

      // A read that started before this write does not have the new row
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<LedgerRows>(queryKey, (old) => old && { ...old, [write.type]: [...old[write.type], row] })
      showNotificationSuccess(translate(isDelete ? 'ledger.notification.deleteSuccess' : 'ledger.notification.saveSuccess'))

      return true
    } catch {
      showNotificationError(translate(isDelete ? 'ledger.notification.deleteError' : 'ledger.notification.saveError'))
      // After a timeout the row may be in the sheet anyway
      queryClient.invalidateQueries({ queryKey })

      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { debts, weddings, isLoading, isError: isError && !data, refetch, save, isSaving }
}

export default useLedger

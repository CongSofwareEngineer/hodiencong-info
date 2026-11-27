'use client'
import { useMutation } from '@tanstack/react-query'
import { ReactNode } from 'react'

import useLanguage from '@/hooks/useLanguage'
import { toastZustand } from '@/zustand/toast'

type Props = {
  /** What is about to be removed, shown so the user can recognise it */
  subject: ReactNode
  onConfirm: () => Promise<unknown>
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

/** Opened through useModal, so it keeps its own pending state like the forms do. */
const ConfirmDelete = ({ subject, onConfirm, refetch, onCancel, onSuccess }: Props) => {
  const { translate } = useLanguage()
  const addToast = toastZustand((state) => state.addToast)

  const { mutate, isPending } = useMutation({
    mutationFn: onConfirm,
    onSuccess: () => {
      addToast({ message: translate('economy.common.deletedSuccess'), variant: 'success' })
      refetch()
      onSuccess()
    },
    onError: (error: unknown) =>
      addToast({ message: translate('economy.common.error'), description: error instanceof Error ? error.message : '', variant: 'error' }, 6000),
  })

  return (
    <div className='flex w-full flex-col gap-4'>
      <p className='text-sm leading-relaxed opacity-70'>{translate('economy.common.confirmDelete')}</p>

      {subject && <p className='rounded-box border border-base-content/10 bg-base-200 p-3 text-sm whitespace-pre-line'>{subject}</p>}

      <div className='flex items-center justify-end gap-3 pt-1'>
        <button className='btn btn-ghost' disabled={isPending} type='button' onClick={onCancel}>
          {translate('economy.common.cancel')}
        </button>
        <button className='btn btn-error' disabled={isPending} type='button' onClick={() => mutate()}>
          {isPending && <span className='loading loading-spinner loading-sm' />}
          {isPending ? translate('economy.common.deleting') : translate('economy.common.delete')}
        </button>
      </div>
    </div>
  )
}

export default ConfirmDelete

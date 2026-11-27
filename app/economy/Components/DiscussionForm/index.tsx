'use client'
import { useMutation } from '@tanstack/react-query'
import { FormEvent, useMemo, useState } from 'react'

import InputForm from '@/components/MyForm/Input'
import InputAreaForm from '@/components/MyForm/InputArea'
import { ECONOMY_MAX_CELL_LENGTH } from '@/constants/economy'
import useLanguage from '@/hooks/useLanguage'
import useMedia from '@/hooks/useMedia'
import EconomyAPI from '@/services/API/Economy'
import { DiscussionField, DiscussionItem } from '@/types/economy'
import { contentFields, isAutoDateField, isLongField, titleField } from '@/utils/economy'
import { toastZustand } from '@/zustand/toast'

const todayText = () => new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' })

type Props = {
  fields: DiscussionField[]
  /** Undefined means "create", an item means "edit that row" */
  item?: DiscussionItem
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

/**
 * Rendered inside the shared modal / drawer, so it owns its own submitting state:
 * the modal store keeps the element it was opened with and never re-renders it with new props.
 *
 * The fields come from the sheet's own header row, so adding a column in Google Sheets
 * adds the matching field here with no code change.
 */
const DiscussionForm = ({ fields, item, refetch, onCancel, onSuccess }: Props) => {
  const { translate } = useLanguage()
  const { isMobile } = useMedia()
  const addToast = toastZustand((state) => state.addToast)

  // Only the id column and the bookkeeping timestamps are left to the server
  const editableFields = useMemo(() => fields.filter((field) => field.role !== 'id' && !isAutoDateField(field)), [fields])

  // Without a title column, the first content column is the one that may not be empty
  const headline = useMemo(() => titleField(editableFields) || contentFields(editableFields)[0], [editableFields])

  const initialValues = useMemo(
    () =>
      editableFields.reduce<Record<string, string>>((result, field) => {
        // A new row starts with today in the owner's own date column
        const fallback = !item && field.role === 'date' ? todayText() : ''

        return { ...result, [field.key]: item?.values[field.key] || fallback }
      }, {}),
    [editableFields, item]
  )

  const [values, setValues] = useState(initialValues)
  const [error, setError] = useState('')

  // Decided once: switching an input to a textarea mid typing would drop focus
  const longKeys = useMemo(
    () => editableFields.filter((field) => isLongField(field, initialValues[field.key])).map((field) => field.key),
    [editableFields, initialValues]
  )

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: Record<string, string>) => (item ? EconomyAPI.updateDiscussion(item.row, payload) : EconomyAPI.createDiscussion(payload)),
    onSuccess: () => {
      addToast({ message: translate(item ? 'economy.common.updatedSuccess' : 'economy.common.createdSuccess'), variant: 'success' })
      refetch()
      onSuccess()
    },
    onError: (mutationError: unknown) =>
      addToast(
        { message: translate('economy.common.error'), description: mutationError instanceof Error ? mutationError.message : '', variant: 'error' },
        6000
      ),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (headline && !values[headline.key]?.trim()) {
      setError(translate('economy.common.required', { field: headline.key }))

      return
    }

    setError('')
    mutate(values)
  }

  return (
    <form className='flex w-full flex-col gap-4' onSubmit={handleSubmit}>
      {item && <p className='text-xs uppercase tracking-[0.2em] opacity-50'>{translate('economy.discussion.row', { row: item.row })}</p>}

      {editableFields.length === 0 && <p className='text-sm leading-relaxed opacity-70'>{translate('economy.discussion.noColumns')}</p>}

      {editableFields.map((field) =>
        longKeys.includes(field.key) ? (
          <InputAreaForm
            key={field.key}
            showCount
            label={field.key}
            maxLength={ECONOMY_MAX_CELL_LENGTH}
            row={isMobile ? 5 : 6}
            value={values[field.key] || ''}
            onChange={(value) => setValues((previous) => ({ ...previous, [field.key]: value }))}
          />
        ) : (
          <InputForm
            key={field.key}
            isRequired={field.key === headline?.key}
            label={field.key}
            maxLength={ECONOMY_MAX_CELL_LENGTH}
            value={values[field.key] || ''}
            onChange={(value) => setValues((previous) => ({ ...previous, [field.key]: value }))}
          />
        )
      )}

      {error && <p className='text-sm text-error'>{error}</p>}

      <div className='flex items-center justify-end gap-3 pt-1'>
        <button className='btn btn-ghost' disabled={isPending} type='button' onClick={onCancel}>
          {translate('economy.common.cancel')}
        </button>
        <button className='btn btn-primary' disabled={isPending} type='submit'>
          {isPending && <span className='loading loading-spinner loading-sm' />}
          {isPending ? translate('economy.common.saving') : translate('economy.common.save')}
        </button>
      </div>
    </form>
  )
}

export default DiscussionForm

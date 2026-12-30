'use client'
import { useMutation } from '@tanstack/react-query'
import { FormEvent, useState } from 'react'

import InputForm from '@/components/MyForm/Input'
import InputAreaForm from '@/components/MyForm/InputArea'
import { ECONOMY_MAX_DOC_TEXT_LENGTH, ECONOMY_MAX_TITLE_LENGTH } from '@/constants/economy'
import useLanguage from '@/hooks/useLanguage'
import useMedia from '@/hooks/useMedia'
import EconomyAPI from '@/services/API/Economy'
import { KnowledgeSection } from '@/types/economy'
import { toastZustand } from '@/zustand/toast'

type Props = {
  /** Undefined means "append a new section" */
  section?: KnowledgeSection
  /** Revision read when the form was opened — Docs rejects the write if the doc moved on */
  revisionId?: string
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

const KnowledgeForm = ({ section, revisionId, refetch, onCancel, onSuccess }: Props) => {
  const { translate } = useLanguage()
  const { isMobile } = useMedia()
  const addToast = toastZustand((state) => state.addToast)

  const [title, setTitle] = useState(section?.title || '')
  const [text, setText] = useState(section?.text || '')
  const [level, setLevel] = useState(section?.level || 2)
  const [error, setError] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      section
        ? EconomyAPI.updateSection({ startIndex: section.startIndex, endIndex: section.endIndex, title: title.trim(), text, level, revisionId })
        : EconomyAPI.createSection({ title: title.trim(), text, level, revisionId }),
    onSuccess: () => {
      addToast({ message: translate(section ? 'economy.common.updatedSuccess' : 'economy.common.createdSuccess'), variant: 'success' })
      refetch()
      onSuccess()
    },
    onError: (mutationError: unknown) => {
      const message = mutationError instanceof Error ? mutationError.message : ''
      // Docs rejects the write when the revision moved on — tell the user to refresh
      const isConflict = /revision/i.test(message)

      addToast(
        {
          message: isConflict ? translate('economy.knowledge.conflict') : translate('economy.common.error'),
          description: isConflict ? '' : message,
          variant: 'error',
        },
        6000
      )
    },
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (!title.trim()) {
      setError(translate('economy.common.required', { field: translate('economy.knowledge.titleLabel') }))

      return
    }

    setError('')
    mutate()
  }

  return (
    <form className='flex w-full flex-col gap-4' onSubmit={handleSubmit}>
      <InputForm
        isRequired
        label={translate('economy.knowledge.titleLabel')}
        maxLength={ECONOMY_MAX_TITLE_LENGTH}
        placeholder={translate('economy.knowledge.titlePlaceholder')}
        value={title}
        onChange={setTitle}
      />

      <fieldset className='fieldset w-full py-0'>
        <legend className='fieldset-legend mb-0 pb-1.5 text-sm font-medium'>{translate('economy.knowledge.levelLabel')}</legend>
        <select className='select w-full' value={level} onChange={(event) => setLevel(Number(event.target.value))}>
          <option value={1}>{translate('economy.knowledge.level1')}</option>
          <option value={2}>{translate('economy.knowledge.level2')}</option>
        </select>
      </fieldset>

      <InputAreaForm
        showCount
        label={translate('economy.knowledge.bodyLabel')}
        maxLength={ECONOMY_MAX_DOC_TEXT_LENGTH}
        placeholder={translate('economy.knowledge.bodyPlaceholder')}
        row={isMobile ? 8 : 12}
        value={text}
        onChange={setText}
      />

      <p className='text-xs leading-relaxed opacity-50'>{translate('economy.knowledge.bodyHint')}</p>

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

export default KnowledgeForm

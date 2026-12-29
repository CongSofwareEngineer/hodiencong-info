import { FormEvent, useState } from 'react'

import AmountInput from '@/components/Ledger/AmountInput'
import InputForm from '@/components/MyForm/Input'
import InputAreaForm from '@/components/MyForm/InputArea'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import { Debt, LEDGER_ACTION, LEDGER_TYPE } from '@/types/ledger'
import { formatVnd, getToday } from '@/utils/ledger'
import { showNotificationError } from '@/utils/notification'

const DebtForm = ({ debt, onSuccess }: { debt?: Debt; onSuccess: () => void }) => {
  const { translate } = useLanguage()
  const { save, isSaving } = useLedger()
  // One id per form: saving again after a timeout cannot create the same debt twice
  const [form, setForm] = useState(() => ({
    _id: debt?._id || crypto.randomUUID(),
    name: debt?.name || '',
    date: debt?.date || getToday(),
    amount: debt ? String(debt.amount) : '',
    note: debt?.note || '',
  }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (debt && Number(form.amount) < debt.paid) {
      showNotificationError(translate('debts.form.amountBelowPaid', { paid: formatVnd(debt.paid) }))

      return
    }

    const isSaved = await save({ type: LEDGER_TYPE.Debt, action: debt ? LEDGER_ACTION.Update : LEDGER_ACTION.Create, record: form })

    if (isSaved) onSuccess()
  }

  return (
    <form className='flex w-full flex-col gap-5' onSubmit={handleSubmit}>
      <InputForm isRequired label={translate('debts.form.name')} maxLength={200} value={form.name} onChange={(name) => setForm({ ...form, name })} />
      <InputForm
        isRequired
        label={translate('debts.form.date')}
        max='9999-12-31'
        type='date'
        value={form.date}
        onChange={(date) => setForm({ ...form, date })}
      />
      <AmountInput label={translate('debts.form.amount')} value={form.amount} onChange={(amount) => setForm({ ...form, amount })} />
      <InputAreaForm label={translate('debts.form.note')} maxLength={1000} value={form.note} onChange={(note) => setForm({ ...form, note })} />
      <button className='btn btn-primary w-full' disabled={isSaving} type='submit'>
        {isSaving && <span className='loading loading-spinner loading-sm' />}
        {translate('common.save')}
      </button>
    </form>
  )
}

export default DebtForm

import { FormEvent, useState } from 'react'

import AmountInput from '@/components/Ledger/AmountInput'
import SelectInput from '@/components/Ledger/SelectInput'
import InputForm from '@/components/MyForm/Input'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import { GIFT_METHOD, LEDGER_ACTION, LEDGER_TYPE, Wedding } from '@/types/ledger'
import { getToday } from '@/utils/ledger'

const WeddingForm = ({ wedding, onSuccess }: { wedding?: Wedding; onSuccess: () => void }) => {
  const { translate } = useLanguage()
  const { save, isSaving } = useLedger()
  // One id per form: saving again after a timeout cannot create the same wedding twice
  const [form, setForm] = useState(() => ({
    _id: wedding?._id || crypto.randomUUID(),
    name: wedding?.name || '',
    date: wedding?.date || getToday(),
    amount: wedding ? String(wedding.amount) : '',
    method: wedding?.method || GIFT_METHOD.Envelope,
  }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const isSaved = await save({ type: LEDGER_TYPE.Wedding, action: wedding ? LEDGER_ACTION.Update : LEDGER_ACTION.Create, record: form })

    if (isSaved) onSuccess()
  }

  return (
    <form className='flex w-full flex-col gap-5' onSubmit={handleSubmit}>
      <InputForm
        isRequired
        label={translate('weddings.form.name')}
        maxLength={200}
        value={form.name}
        onChange={(name) => setForm({ ...form, name })}
      />
      <InputForm
        isRequired
        label={translate('weddings.form.date')}
        max='9999-12-31'
        type='date'
        value={form.date}
        onChange={(date) => setForm({ ...form, date })}
      />
      <AmountInput label={translate('weddings.form.amount')} value={form.amount} onChange={(amount) => setForm({ ...form, amount })} />
      <SelectInput
        label={translate('weddings.form.method')}
        options={Object.values(GIFT_METHOD).map((value) => ({ value, label: translate(`weddings.method.${value}`) }))}
        value={form.method}
        onChange={(method) => setForm({ ...form, method })}
      />
      <button className='btn btn-primary w-full' disabled={isSaving} type='submit'>
        {isSaving && <span className='loading loading-spinner loading-sm' />}
        {translate('common.save')}
      </button>
    </form>
  )
}

export default WeddingForm

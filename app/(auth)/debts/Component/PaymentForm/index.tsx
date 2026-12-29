import { FormEvent, useState } from 'react'

import AmountInput from '@/components/Ledger/AmountInput'
import SelectInput from '@/components/Ledger/SelectInput'
import InputForm from '@/components/MyForm/Input'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import { Debt, DebtPayment, LEDGER_ACTION, LEDGER_TYPE, PAYMENT_METHOD } from '@/types/ledger'
import { formatVnd, getToday } from '@/utils/ledger'
import { showNotificationError } from '@/utils/notification'

type Props = {
  debt: Debt
  payment?: DebtPayment
  onDone: () => void
}

const PaymentForm = ({ debt, payment, onDone }: Props) => {
  const { translate } = useLanguage()
  const { save, isSaving } = useLedger()
  const [form, setForm] = useState(() => ({
    _id: payment?._id || crypto.randomUUID(),
    debtId: debt._id,
    date: payment?.date || getToday(),
    amount: payment ? String(payment.amount) : '',
    method: payment?.method || PAYMENT_METHOD.Cash,
  }))

  // The amount this payment already has does not count against itself
  const savedAmount = debt.payments.find((item) => item._id === form._id)?.amount || 0
  const maxAmount = debt.remaining + savedAmount

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (Number(form.amount) > maxAmount) {
      showNotificationError(translate('debts.payment.amountAboveRemaining', { remaining: formatVnd(maxAmount) }))

      return
    }

    const isSaved = await save({
      type: LEDGER_TYPE.DebtPayment,
      action: payment ? LEDGER_ACTION.Update : LEDGER_ACTION.Create,
      record: form,
    })

    if (isSaved) onDone()
  }

  return (
    <form className='flex w-full flex-col gap-4 rounded-box border border-base-content/10 bg-base-200 p-4' onSubmit={handleSubmit}>
      <div className='font-semibold'>{translate(payment ? 'debts.payment.edit' : 'debts.payment.add')}</div>
      <AmountInput label={translate('debts.payment.amount')} value={form.amount} onChange={(amount) => setForm({ ...form, amount })} />
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <InputForm
          isRequired
          label={translate('debts.payment.date')}
          max='9999-12-31'
          type='date'
          value={form.date}
          onChange={(date) => setForm({ ...form, date })}
        />
        <SelectInput
          label={translate('debts.payment.method')}
          options={Object.values(PAYMENT_METHOD).map((value) => ({ value, label: translate(`debts.method.${value}`) }))}
          value={form.method}
          onChange={(method) => setForm({ ...form, method })}
        />
      </div>
      <div className='flex gap-2'>
        {payment && (
          <button className='btn btn-ghost flex-1' disabled={isSaving} onClick={onDone} type='button'>
            {translate('common.cancel')}
          </button>
        )}
        <button className='btn btn-primary flex-1' disabled={isSaving} type='submit'>
          {isSaving && <span className='loading loading-spinner loading-sm' />}
          {translate('common.save')}
        </button>
      </div>
    </form>
  )
}

export default PaymentForm

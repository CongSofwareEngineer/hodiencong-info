import { useState } from 'react'

import PaymentForm from '../PaymentForm'

import RowActions from '@/components/Ledger/RowActions'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import { DEBT_STATUS, DebtPayment, LEDGER_ACTION, LEDGER_TYPE, PAYMENT_METHOD } from '@/types/ledger'
import { formatDate, formatVnd } from '@/utils/ledger'

/** Content of the payments modal. Takes the id and not the debt, so it follows every change while it is open. */
const DebtPayments = ({ debtId }: { debtId: string }) => {
  const { translate } = useLanguage()
  const { debts, save, isSaving } = useLedger()
  const [editing, setEditing] = useState<DebtPayment>()
  // A new key gives the next payment an empty form with its own id
  const [formKey, setFormKey] = useState(0)

  const debt = debts.find((item) => item._id === debtId)

  if (!debt) return null

  const resetForm = () => {
    setEditing(undefined)
    setFormKey((key) => key + 1)
  }

  const handleEdit = (payment: DebtPayment) => {
    setEditing(payment)
    setFormKey((key) => key + 1)
  }

  const handleDelete = async (payment: DebtPayment) => {
    if (!confirm(translate('debts.payment.confirmDelete'))) return

    const isDeleted = await save({ type: LEDGER_TYPE.DebtPayment, action: LEDGER_ACTION.Delete, record: { _id: payment._id } })

    if (isDeleted && editing?._id === payment._id) resetForm()
  }

  const totals = [
    { label: translate('debts.list.amount'), value: debt.amount },
    { label: translate('debts.list.paid'), value: debt.paid },
    { label: translate('debts.list.remaining'), value: debt.remaining },
  ]

  return (
    <div className='flex w-full flex-col gap-5'>
      <div className='grid grid-cols-3 gap-2'>
        {totals.map((item) => (
          <div key={item.label}>
            <div className='text-xs opacity-60'>{item.label}</div>
            <div className='font-mono text-sm font-bold sm:text-base'>{formatVnd(item.value)}</div>
          </div>
        ))}
      </div>

      {debt.note && <p className='whitespace-pre-wrap break-words text-sm opacity-80'>{debt.note}</p>}

      {(editing || debt.status !== DEBT_STATUS.Paid) && <PaymentForm key={formKey} debt={debt} payment={editing} onDone={resetForm} />}

      <div>
        <div className='mb-2 font-semibold'>{translate('debts.payment.history')}</div>
        {debt.payments.length === 0 && <p className='text-sm italic opacity-60'>{translate('debts.payment.empty')}</p>}
        <ul className='divide-y divide-base-content/10'>
          {debt.payments.map((payment) => (
            <li key={payment._id} className='flex items-center justify-between gap-3 py-3'>
              <div>
                <div className='font-mono font-semibold'>{formatVnd(payment.amount)}</div>
                <div className='text-xs opacity-60'>
                  {formatDate(payment.date)} · {translate(`debts.method.${payment.method as PAYMENT_METHOD}`, {}, payment.method)}
                </div>
              </div>
              <div className='flex gap-2'>
                <RowActions isDisabled={isSaving} onDelete={() => handleDelete(payment)} onEdit={() => handleEdit(payment)} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default DebtPayments

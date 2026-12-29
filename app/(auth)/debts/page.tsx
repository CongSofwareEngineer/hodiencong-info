'use client'

import { useState } from 'react'

import DebtForm from './Component/DebtForm'
import DebtPayments from './Component/DebtPayments'

import LedgerLayout from '@/components/Ledger/Layout'
import LedgerList from '@/components/Ledger/List'
import RowActions from '@/components/Ledger/RowActions'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import useModal from '@/hooks/useModal'
import { Debt, DEBT_STATUS, LEDGER_ACTION, LEDGER_TYPE } from '@/types/ledger'
import { formatDate, formatVnd, matchesSearch, sumBy } from '@/utils/ledger'
import { cn } from '@/utils/tailwind'

const STATUS_BADGE = {
  [DEBT_STATUS.Owing]: 'badge-error',
  [DEBT_STATUS.Partial]: 'badge-warning',
  [DEBT_STATUS.Paid]: 'badge-success',
}

const DebtsPage = () => {
  const { translate } = useLanguage()
  const { openModal, closeModal } = useModal()
  const { debts, isLoading, isError, refetch, save, isSaving } = useLedger()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const data = debts.filter((debt) => (!status || debt.status === status) && matchesSearch(search, debt.name, debt.note))

  const openForm = (debt?: Debt) => {
    openModal({
      title: translate(debt ? 'debts.form.editTitle' : 'debts.form.addTitle'),
      // The key gives every opening its own form, so a new debt never reuses the id of the last one
      children: <DebtForm key={crypto.randomUUID()} debt={debt} onSuccess={closeModal} />,
    })
  }

  const openPayments = (debt: Debt) => {
    openModal({ title: debt.name, children: <DebtPayments key={crypto.randomUUID()} debtId={debt._id} /> })
  }

  const handleDelete = (debt: Debt) => {
    if (!confirm(translate('debts.list.confirmDelete', { name: debt.name }))) return

    save({ type: LEDGER_TYPE.Debt, action: LEDGER_ACTION.Delete, record: { _id: debt._id } })
  }

  const columns = [
    {
      key: 'name',
      header: translate('debts.list.name'),
      render: (debt: Debt) => (
        <button className='link link-hover text-left font-semibold' onClick={() => openPayments(debt)} type='button'>
          {debt.name}
        </button>
      ),
    },
    { key: 'date', header: translate('debts.list.date'), render: (debt: Debt) => formatDate(debt.date) },
    { key: 'amount', header: translate('debts.list.amount'), render: (debt: Debt) => <span className='font-mono'>{formatVnd(debt.amount)}</span> },
    { key: 'paid', header: translate('debts.list.paid'), render: (debt: Debt) => <span className='font-mono'>{formatVnd(debt.paid)}</span> },
    {
      key: 'remaining',
      header: translate('debts.list.remaining'),
      render: (debt: Debt) => <span className='font-mono font-bold'>{formatVnd(debt.remaining)}</span>,
    },
    {
      key: 'status',
      header: translate('debts.list.status'),
      render: (debt: Debt) => (
        <span className={cn('badge badge-soft whitespace-nowrap', STATUS_BADGE[debt.status])}>{translate(`debts.status.${debt.status}`)}</span>
      ),
    },
    {
      key: 'actions',
      header: translate('common.actions'),
      className: 'text-right',
      render: (debt: Debt) => (
        <div className='flex justify-end gap-2'>
          <button className='btn btn-outline btn-sm whitespace-nowrap rounded-lg' onClick={() => openPayments(debt)} type='button'>
            {translate(debt.status === DEBT_STATUS.Paid ? 'debts.payment.history' : 'debts.payment.add')}
          </button>
          <RowActions isDisabled={isSaving} onDelete={() => handleDelete(debt)} onEdit={() => openForm(debt)} />
        </div>
      ),
    },
  ]

  return (
    <LedgerLayout
      filter={status}
      filterOptions={Object.values(DEBT_STATUS).map((value) => ({ value, label: translate(`debts.status.${value}`) }))}
      isError={isError}
      isLoading={isLoading}
      search={search}
      subtitle={translate('debts.list.subtitle')}
      summary={[
        { label: translate('debts.summary.amount'), value: formatVnd(sumBy(data, 'amount')) },
        { label: translate('debts.summary.paid'), value: formatVnd(sumBy(data, 'paid')), tone: 'good' },
        { label: translate('debts.summary.remaining'), value: formatVnd(sumBy(data, 'remaining')), tone: 'bad' },
      ]}
      title={translate('debts.title')}
      onAdd={() => openForm()}
      onFilter={setStatus}
      onRetry={refetch}
      onSearch={setSearch}
    >
      <LedgerList columns={columns} data={data} emptyMessage={translate('debts.list.empty')} isLoading={isLoading} />
    </LedgerLayout>
  )
}

export default DebtsPage

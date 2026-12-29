'use client'

import { useState } from 'react'

import WeddingForm from './Component/WeddingForm'

import LedgerLayout from '@/components/Ledger/Layout'
import LedgerList from '@/components/Ledger/List'
import RowActions from '@/components/Ledger/RowActions'
import useLedger from '@/hooks/react-query/useLedger'
import useLanguage from '@/hooks/useLanguage'
import useModal from '@/hooks/useModal'
import { GIFT_METHOD, LEDGER_ACTION, LEDGER_TYPE, Wedding } from '@/types/ledger'
import { formatDate, formatVnd, matchesSearch, sumBy } from '@/utils/ledger'
import { cn } from '@/utils/tailwind'

const WeddingsPage = () => {
  const { translate } = useLanguage()
  const { openModal, closeModal } = useModal()
  const { weddings, isLoading, isError, refetch, save, isSaving } = useLedger()
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState('')

  const data = weddings.filter((wedding) => (!method || wedding.method === method) && matchesSearch(search, wedding.name))

  const getTotal = (giftMethod: GIFT_METHOD) =>
    formatVnd(
      sumBy(
        data.filter((wedding) => wedding.method === giftMethod),
        'amount'
      )
    )

  const openForm = (wedding?: Wedding) => {
    openModal({
      title: translate(wedding ? 'weddings.form.editTitle' : 'weddings.form.addTitle'),
      // The key gives every opening its own form, so a new wedding never reuses the id of the last one
      children: <WeddingForm key={crypto.randomUUID()} wedding={wedding} onSuccess={closeModal} />,
    })
  }

  const handleDelete = (wedding: Wedding) => {
    if (!confirm(translate('weddings.list.confirmDelete', { name: wedding.name }))) return

    save({ type: LEDGER_TYPE.Wedding, action: LEDGER_ACTION.Delete, record: { _id: wedding._id } })
  }

  const columns = [
    { key: 'name', header: translate('weddings.list.name'), render: (wedding: Wedding) => <span className='font-semibold'>{wedding.name}</span> },
    { key: 'date', header: translate('weddings.list.date'), render: (wedding: Wedding) => formatDate(wedding.date) },
    {
      key: 'amount',
      header: translate('weddings.list.amount'),
      render: (wedding: Wedding) => <span className='font-mono font-bold'>{formatVnd(wedding.amount)}</span>,
    },
    {
      key: 'method',
      header: translate('weddings.list.status'),
      render: (wedding: Wedding) => (
        <span className={cn('badge badge-soft whitespace-nowrap', wedding.method === GIFT_METHOD.Transfer ? 'badge-info' : 'badge-warning')}>
          {translate(`weddings.method.${wedding.method as GIFT_METHOD}`, {}, wedding.method)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: translate('common.actions'),
      className: 'text-right',
      render: (wedding: Wedding) => (
        <div className='flex justify-end gap-2'>
          <RowActions isDisabled={isSaving} onDelete={() => handleDelete(wedding)} onEdit={() => openForm(wedding)} />
        </div>
      ),
    },
  ]

  return (
    <LedgerLayout
      filter={method}
      filterOptions={Object.values(GIFT_METHOD).map((value) => ({ value, label: translate(`weddings.method.${value}`) }))}
      isError={isError}
      isLoading={isLoading}
      search={search}
      subtitle={translate('weddings.list.subtitle')}
      summary={[
        { label: translate('weddings.summary.total'), value: formatVnd(sumBy(data, 'amount')), tone: 'focus' },
        { label: translate('weddings.summary.envelope'), value: getTotal(GIFT_METHOD.Envelope) },
        { label: translate('weddings.summary.transfer'), value: getTotal(GIFT_METHOD.Transfer) },
      ]}
      title={translate('weddings.title')}
      onAdd={() => openForm()}
      onFilter={setMethod}
      onRetry={refetch}
      onSearch={setSearch}
    >
      <LedgerList columns={columns} data={data} emptyMessage={translate('weddings.list.empty')} isLoading={isLoading} />
    </LedgerLayout>
  )
}

export default WeddingsPage

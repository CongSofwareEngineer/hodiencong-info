import { ReactNode } from 'react'

import { SearchIcon } from '@/components/Icons/Functions/Search'
import { PlusIcon } from '@/components/Icons/Plus'
import SummaryCard, { SummaryCardProps } from '@/components/SummaryCard'
import useLanguage from '@/hooks/useLanguage'

type Props = {
  title: string
  subtitle: string
  summary: SummaryCardProps[]
  search: string
  onSearch: (value: string) => void
  filter: string
  filterOptions: { value: string; label: string }[]
  onFilter: (value: string) => void
  onAdd: () => void
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  children: ReactNode
}

/** Shared frame of the debts and weddings pages: title, totals, search and filter. */
const LedgerLayout = ({
  title,
  subtitle,
  summary,
  search,
  onSearch,
  filter,
  filterOptions,
  onFilter,
  onAdd,
  isLoading,
  isError,
  onRetry,
  children,
}: Props) => {
  const { translate } = useLanguage()

  const renderContent = () => {
    if (isError) {
      return (
        <div className='flex flex-col items-center gap-4 rounded-box border border-error/30 bg-base-200 p-10 text-center'>
          <p className='text-sm'>{translate('ledger.list.loadError')}</p>
          <button className='btn btn-primary btn-sm' onClick={onRetry} type='button'>
            {translate('ledger.list.retry')}
          </button>
        </div>
      )
    }

    return (
      <>
        <div className='mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3'>
          {summary.map((item) => (
            <SummaryCard key={item.label} {...item} isLoading={isLoading} />
          ))}
        </div>

        <div className='mb-6 flex flex-wrap gap-2'>
          <label className='input min-w-40 flex-1 sm:max-w-[400px]'>
            <SearchIcon className='size-4 opacity-50' />
            <input
              className='grow'
              placeholder={translate('ledger.list.searchPlaceholder')}
              type='search'
              value={search}
              onChange={(e) => onSearch(e.target.value)}
            />
          </label>
          <select
            aria-label={translate('ledger.list.filter')}
            className='select w-auto min-w-36'
            value={filter}
            onChange={(e) => onFilter(e.target.value)}
          >
            <option value=''>{translate('ledger.list.all')}</option>
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {children}
      </>
    )
  }

  return (
    <div className='container mx-auto animate-slide-up p-6 font-sans'>
      <div className='mb-10 flex flex-wrap items-center justify-between gap-4'>
        <div className='space-y-1'>
          <h1 className='text-3xl font-bold tracking-tight dark:text-white'>{title}</h1>
          <p className='text-sm text-gray-500 dark:text-slate-400'>{subtitle}</p>
        </div>
        <button className='btn btn-primary shadow-xl shadow-primary/20' disabled={isLoading || isError} onClick={onAdd} type='button'>
          <PlusIcon className='size-5' />
          {translate('ledger.list.add')}
        </button>
      </div>
      {renderContent()}
    </div>
  )
}

export default LedgerLayout

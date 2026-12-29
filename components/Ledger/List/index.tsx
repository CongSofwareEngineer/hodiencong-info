import { ReactNode } from 'react'

import MyTable from '@/components/MyTable'
import useMedia from '@/hooks/useMedia'

type Column<T> = {
  key: string
  header: string
  render: (item: T) => ReactNode
  className?: string
}

type Props<T> = {
  /** The first column is the title of the card on mobile, the `actions` one goes at the bottom */
  columns: Column<T>[]
  data: T[]
  isLoading: boolean
  emptyMessage: string
}

/** A table on desktop, one card per item on mobile. */
const LedgerList = <T extends { _id: string }>({ columns, data, isLoading, emptyMessage }: Props<T>) => {
  const { isMobile } = useMedia()

  if (!isMobile) return <MyTable columns={columns} data={data} isLoading={isLoading} noDataMessage={emptyMessage} />

  if (isLoading) {
    return (
      <div className='space-y-4'>
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className='skeleton h-40 w-full rounded-xl' />
        ))}
      </div>
    )
  }

  if (data.length === 0) return <div className='p-8 text-center italic text-gray-500 dark:text-gray-400'>{emptyMessage}</div>

  const [title, ...others] = columns
  const actions = others.find((column) => column.key === 'actions')
  const details = others.filter((column) => column !== actions)

  return (
    <div className='space-y-4'>
      {data.map((item) => (
        <div key={item._id} className='space-y-3 rounded-xl border bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-[#0f172a]'>
          <div className='text-lg font-bold dark:text-white'>{title.render(item)}</div>
          {details.map((column) => (
            <div key={column.key} className='flex items-center justify-between gap-4 text-sm'>
              <span className='text-gray-500 dark:text-slate-400'>{column.header}</span>
              <span className='text-right'>{column.render(item)}</span>
            </div>
          ))}
          {actions?.render(item)}
        </div>
      ))}
    </div>
  )
}

export default LedgerList

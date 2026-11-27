'use client'
import FieldValue from '../FieldValue'

import { EditIcon } from '@/components/Icons/Functions/Edit'
import useLanguage from '@/hooks/useLanguage'
import { DiscussionField, DiscussionItem } from '@/types/economy'
import { cn } from '@/utils/tailwind'

type Props = {
  fields: DiscussionField[]
  items: DiscussionItem[]
  canWrite: boolean
  expandedRows: number[]
  activeTag: string
  onToggleRow: (row: number) => void
  onTagClick: (tag: string) => void
  onEdit: (item: DiscussionItem) => void
  onDelete: (item: DiscussionItem) => void
}

/** Date columns stay on one line; everything else may wrap. */
const columnWidth = (field: DiscussionField) => {
  if (field.role === 'date') return 'w-36 whitespace-nowrap'
  if (field.role === 'status' || field.role === 'id') return 'w-32'
  if (field.role === 'author') return 'w-40'

  return 'min-w-[16rem]'
}

const DiscussionTable = ({ fields, items, canWrite, expandedRows, activeTag, onToggleRow, onTagClick, onEdit, onDelete }: Props) => {
  const { translate } = useLanguage()

  const headerClass = 'whitespace-nowrap px-4 py-3 text-left font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white/40'
  const actionClass =
    'flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/55 transition-colors hover:border-cyan-300/50 hover:text-cyan-200'

  return (
    <div className='glass overflow-hidden rounded-2xl border border-white/10'>
      <div className='overflow-x-auto'>
        <table className='w-full border-collapse text-sm'>
          <thead className='sticky top-0 z-[1] bg-[#070912]/95 backdrop-blur'>
            <tr className='border-b border-white/10'>
              <th className={cn(headerClass, 'w-10')}>
                <span className='sr-only'>{translate('economy.common.detail')}</span>
              </th>
              {fields.map((field) => (
                <th key={field.key} className={cn(headerClass, columnWidth(field))}>
                  {field.key}
                </th>
              ))}
              {canWrite && <th className={cn(headerClass, 'w-px text-right')}>{translate('economy.common.actions')}</th>}
            </tr>
          </thead>

          <tbody>
            {items.map((item) => {
              const isOpen = expandedRows.includes(item.row)

              return (
                <tr
                  key={item.row}
                  className={cn(
                    'border-b border-white/5 align-top transition-colors last:border-b-0',
                    isOpen ? 'bg-cyan-400/[0.04]' : 'hover:bg-white/[0.03]'
                  )}
                >
                  <td className='px-3 py-3'>
                    <button
                      aria-expanded={isOpen}
                      aria-label={isOpen ? translate('economy.common.collapseRow') : translate('economy.common.expand')}
                      className='flex h-6 w-6 items-center justify-center rounded text-white/35 transition-colors hover:text-cyan-200'
                      type='button'
                      onClick={() => onToggleRow(item.row)}
                    >
                      <span className={cn('transition-transform duration-200', isOpen && 'rotate-90')}>›</span>
                    </button>
                  </td>

                  {fields.map((field) => (
                    <td key={field.key} className={cn('px-4 py-3 text-white/70', field.role === 'date' && 'font-mono text-white/55')}>
                      <FieldValue activeTag={activeTag} clamp={!isOpen} field={field} item={item} onTagClick={onTagClick} />
                    </td>
                  ))}

                  {canWrite && (
                    <td className='px-4 py-3'>
                      <div className='flex items-center justify-end gap-2'>
                        <button aria-label={translate('economy.common.edit')} className={actionClass} type='button' onClick={() => onEdit(item)}>
                          <EditIcon className='h-4 w-4' />
                        </button>
                        <button
                          className='rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] uppercase tracking-wider text-white/50 transition-colors hover:border-rose-300/50 hover:text-rose-200'
                          type='button'
                          onClick={() => onDelete(item)}
                        >
                          {translate('economy.common.delete')}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DiscussionTable

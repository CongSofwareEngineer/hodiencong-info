'use client'
import FieldValue from '../FieldValue'

import { EditIcon } from '@/components/Icons/Functions/Edit'
import useLanguage from '@/hooks/useLanguage'
import { DiscussionField, DiscussionItem } from '@/types/economy'
import { isAutoDateField, valueOf } from '@/utils/economy'
import { cn } from '@/utils/tailwind'

type Props = {
  fields: DiscussionField[]
  items: DiscussionItem[]
  canWrite: boolean
  activeTag: string
  onTagClick: (tag: string) => void
  onEdit: (item: DiscussionItem) => void
  onDelete: (item: DiscussionItem) => void
}

/**
 * Mobile view: no columns and no sideways scrolling. Each record is one block,
 * every column stacked as a bold label over its value.
 */
const DiscussionList = ({ fields, items, canWrite, activeTag, onTagClick, onEdit, onDelete }: Props) => {
  const { translate } = useLanguage()

  // The owner's own date column becomes the heading of the block
  const headerField = fields.find((field) => field.role === 'date' && !isAutoDateField(field))
  const bodyFields = fields.filter((field) => field.key !== headerField?.key && field.role !== 'id')

  return (
    <ul className='flex flex-col gap-4'>
      {items.map((item) => (
        <li key={item.row} className='glass shine-border flex flex-col gap-4 rounded-2xl border border-white/10 p-5'>
          <div className='flex items-center gap-3 border-b border-white/10 pb-3'>
            <div className='flex flex-1 flex-col gap-0.5'>
              <span className='font-mono text-[10px] uppercase tracking-[0.3em] text-white/30'>
                {translate('economy.discussion.row', { row: item.row })}
              </span>
              <span className='font-display text-lg font-bold tracking-wide text-white'>
                {valueOf(item, headerField) || translate('economy.common.noValue')}
              </span>
            </div>

            {canWrite && (
              <div className='flex shrink-0 items-center gap-2'>
                <button
                  aria-label={translate('economy.common.edit')}
                  className='flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition-colors hover:border-cyan-300/50 hover:text-cyan-200'
                  type='button'
                  onClick={() => onEdit(item)}
                >
                  <EditIcon className='h-4 w-4' />
                </button>
                <button
                  className='rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] uppercase tracking-wider text-white/50 transition-colors hover:border-rose-300/50 hover:text-rose-200'
                  type='button'
                  onClick={() => onDelete(item)}
                >
                  {translate('economy.common.delete')}
                </button>
              </div>
            )}
          </div>

          <dl className='flex flex-col gap-4'>
            {bodyFields.map((field) => (
              <div key={field.key} className='flex flex-col gap-1.5'>
                <dt className='font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-cyan-200/70'>{field.key}</dt>
                <dd className={cn('text-[15px] text-white/75', field.role === 'date' && 'font-mono text-white/55')}>
                  <FieldValue activeTag={activeTag} field={field} item={item} onTagClick={onTagClick} />
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  )
}

export default DiscussionList

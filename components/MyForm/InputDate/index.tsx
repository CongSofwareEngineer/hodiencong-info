import { CSSProperties, ToggleEvent, useId, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { enUS } from 'react-day-picker/locale/en-US'
import { vi } from 'react-day-picker/locale/vi'

import CalendarIcon from '@/components/Icons/Calendar'
import useLanguage from '@/hooks/useLanguage'
import { formatDate, toDateValue } from '@/utils/ledger'
import { cn } from '@/utils/tailwind'
import { LANGUAGE_SUPPORT } from '@/zustand/language'

// Years offered in the dropdown, around today
const YEARS_BEFORE = 50
const YEARS_AFTER = 10

type Props = {
  label: string
  /** yyyy-mm-dd, like <input type='date'> */
  value?: string
  onChange: (value: string) => void
  isRequired?: boolean
  className?: string
}

/** Local midnight: new Date('2026-12-29') is UTC and can fall on another day */
const toDate = (value?: string) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : undefined)

const InputDate = ({ label, value, onChange, isRequired, className }: Props) => {
  const { translate, lang } = useLanguage()
  const id = useId()
  const popoverRef = useRef<HTMLDivElement>(null)
  // Remounts the calendar each time it opens, so it starts at the selected month. Nothing is rendered before that.
  const [openCount, setOpenCount] = useState(0)

  const selected = toDate(value)
  const year = new Date().getFullYear()
  const anchorName = `--date-${id}`

  const handleToggle = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState === 'open') setOpenCount((count) => count + 1)
  }

  const handleSelect = (date?: Date) => {
    onChange(date ? toDateValue(date) : '')
    popoverRef.current?.hidePopover()
  }

  return (
    <fieldset className={cn('fieldset w-full py-0', className)}>
      <legend className='fieldset-legend mb-0 pb-1.5 text-sm font-medium'>
        {label}
        {isRequired && <span className='text-error'>*</span>}
      </legend>
      <button
        aria-label={`${label}: ${value ? formatDate(value) : translate('placeholder.selectDate')}`}
        className='input w-full cursor-pointer justify-between'
        popoverTarget={id}
        style={{ anchorName } as CSSProperties}
        type='button'
      >
        <span className={cn('truncate', !value && 'opacity-50')}>{value ? formatDate(value) : translate('placeholder.selectDate')}</span>
        <CalendarIcon aria-hidden className='size-4 shrink-0 opacity-60' />
      </button>
      <div
        ref={popoverRef}
        className='dropdown my-1 rounded-box shadow-lg [position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline]'
        id={id}
        popover='auto'
        style={{ positionAnchor: anchorName } as CSSProperties}
        onToggle={handleToggle}
      >
        {openCount > 0 && (
          <DayPicker
            key={openCount}
            // The user just opened it: arrow keys work right away
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            captionLayout='dropdown'
            className='react-day-picker border-base-content/15'
            defaultMonth={selected}
            endMonth={new Date(year + YEARS_AFTER, 11)}
            locale={lang === LANGUAGE_SUPPORT.VN ? vi : enUS}
            mode='single'
            required={isRequired}
            selected={selected}
            startMonth={new Date(year - YEARS_BEFORE, 0)}
            onSelect={handleSelect}
          />
        )}
      </div>
    </fieldset>
  )
}

export default InputDate

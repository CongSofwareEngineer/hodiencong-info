import { useCallback, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

import NavLink from '../Components/NavLink'

import { ArrowDownIcon } from '@/components/Icons/ArrowDown'
import { OTHER_NAV } from '@/constants/navigation'
import useDismiss from '@/hooks/useDismiss'
import useLanguage from '@/hooks/useLanguage'
import { cn } from '@/utils/tailwind'

/** "Other" pages: a dropdown on desktop, a plain section of the menu on smaller screens */
const OtherMenu = ({ onNavigate }: { onNavigate: () => void }) => {
  const { translate } = useLanguage()
  const pathName = usePathname()
  const ref = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const close = useCallback(() => setIsOpen(false), [])
  const isActive = OTHER_NAV.some((item) => item.link === pathName)

  useDismiss(ref, isOpen, close)

  return (
    <div ref={ref} className='relative'>
      <p className='mt-2 border-t border-white/10 px-4 pb-1 pt-4 text-xs uppercase tracking-[0.2em] text-white/60 xl:hidden'>
        {translate('header.nav.other')}
      </p>
      <button
        aria-controls='header-other'
        aria-expanded={isOpen}
        className={cn(
          'hidden cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm uppercase tracking-[0.1em] text-white/70 transition-colors duration-300 hover:text-white xl:flex',
          isActive && 'bg-white text-black hover:text-black'
        )}
        type='button'
        onClick={() => setIsOpen((value) => !value)}
      >
        {translate('header.nav.other')}
        <ArrowDownIcon className={cn('size-3.5 transition-transform duration-300', isOpen && 'rotate-180')} />
      </button>
      <ul
        className={cn(
          'flex flex-col gap-1',
          'xl:absolute xl:right-0 xl:top-full xl:mt-4 xl:min-w-52 xl:rounded-2xl xl:border xl:border-white/10 xl:bg-[#0b0d18] xl:p-2 xl:shadow-2xl',
          !isOpen && 'xl:hidden'
        )}
        id='header-other'
      >
        {OTHER_NAV.map((item) => (
          <li key={item.key} className='flex flex-col'>
            <NavLink
              className='xl:rounded-xl'
              href={item.link}
              onClick={() => {
                close()
                onNavigate()
              }}
            >
              {translate(`header.nav.${item.key}`)}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default OtherMenu

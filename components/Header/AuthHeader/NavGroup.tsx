import { useRef } from 'react'
import { usePathname } from 'next/navigation'

import NavLink, { ACTIVE_NAV_CLASS } from '../Components/NavLink'

import { HEADER_MOBILE_WIDTH, NavGroupItem } from '@/constants/navigation'
import useLanguage from '@/hooks/useLanguage'
import useMedia from '@/hooks/useMedia'
import { cn } from '@/utils/tailwind'

type NavGroupProps = {
  group: NavGroupItem
  onNavigate: () => void
}

/**
 * Pages under one name: an item of the daisyUI megamenu on desktop, a titled section of the menu on smaller screens.
 * The browser opens and closes the popover, only a click on one of its links has to close it by hand.
 */
const NavGroup = ({ group, onNavigate }: NavGroupProps) => {
  const { translate } = useLanguage()
  const pathName = usePathname()
  const { isMobile } = useMedia(HEADER_MOBILE_WIDTH)
  const popoverRef = useRef<HTMLDivElement>(null)
  const popoverId = `header-nav-${group.key}`
  const isActive = group.items.some((item) => item.link === pathName)

  const handleNavigate = () => {
    popoverRef.current?.hidePopover()
    onNavigate()
  }

  const links = group.items.map((item) => (
    <li key={item.key}>
      <NavLink className='rounded-xl' href={item.link} onClick={handleNavigate}>
        {translate(`header.nav.${item.key}`)}
      </NavLink>
    </li>
  ))

  if (isMobile) {
    return (
      <ul className='menu mt-2 w-full border-t border-white/10 p-0 pt-2'>
        <li className='menu-title px-4 text-xs uppercase tracking-[0.2em]'>{translate(`header.nav.${group.key}`)}</li>
        {links}
      </ul>
    )
  }

  return (
    <>
      <button
        className={cn('whitespace-nowrap rounded-full uppercase tracking-[0.1em] text-white/70 hover:text-white', isActive && ACTIVE_NAV_CLASS)}
        popoverTarget={popoverId}
        type='button'
      >
        {translate(`header.nav.${group.key}`)}
      </button>
      <div ref={popoverRef} className='mt-4 border-white/10 bg-base-200 shadow-2xl' id={popoverId} popover='auto'>
        <ul className='menu min-w-52 gap-1'>{links}</ul>
      </div>
    </>
  )
}

export default NavGroup

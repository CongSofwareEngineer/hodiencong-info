'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import { CloseIcon } from '@/components/Icons/Functions/Close'
import { MenuIcon } from '@/components/Icons/Functions/Menu'
import MyImage from '@/components/MyImage'
import { images } from '@/config/images'
import { PROFILE } from '@/constants/profile'
import useDismiss from '@/hooks/useDismiss'
import useLanguage from '@/hooks/useLanguage'
import { cn } from '@/utils/tailwind'

type HeaderShellProps = {
  /** Menu content. Leave out for a header without a menu */
  renderNav?: (closeMenu: () => void) => React.ReactNode
  actions: React.ReactNode
  /** See-through until the page is scrolled, for pages that open on a hero */
  isTransparentOnTop?: boolean
  /** Logo only on phones, to leave room for the actions */
  isCompact?: boolean
}

const HeaderShell = ({ renderNav, actions, isTransparentOnTop = false, isCompact = false }: HeaderShellProps) => {
  const { translate } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  useDismiss(ref, isMenuOpen, closeMenu)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      ref={ref}
      className={cn(
        'dark fixed inset-x-0 top-0 z-[11] flex h-16 w-full items-center border-b text-white transition-colors duration-500 md:h-20',
        isTransparentOnTop && !isScrolled && !isMenuOpen ? 'border-transparent bg-transparent' : 'border-white/10 bg-[#03040b]/80 backdrop-blur-xl'
      )}
    >
      <div className='m-auto flex h-full w-full max-w-[1550px] items-center justify-between gap-3 px-4 md:px-5'>
        <Link aria-label={PROFILE.name} className='group flex min-w-0 items-center gap-3' href='/'>
          <span className='relative flex h-10 w-10 min-w-10 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/5 transition-transform duration-500 group-hover:rotate-[360deg]'>
            <MyImage fill alt='logo-ho-dien-cong' className='!h-7 !w-7' sizes='40px' src={images.favicon} />
          </span>
          <span className={cn('min-w-0 flex-col leading-tight', isCompact ? 'hidden sm:flex' : 'flex')}>
            <span className='truncate font-display text-lg uppercase tracking-wider'>{PROFILE.name}</span>
            <span className='hidden items-center gap-1.5 whitespace-nowrap text-[10px] uppercase tracking-[0.25em] text-white/50 sm:flex'>
              <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400' />
              {translate('header.softwareEngineer')}
            </span>
          </span>
        </Link>

        {/* One nav for every screen size, shown or hidden by CSS only: its links are always in the server HTML */}
        {renderNav && (
          <nav
            aria-label={translate('header.menu')}
            className={cn(
              'absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto border-b border-white/10 bg-[#03040b] p-4 md:max-h-[calc(100dvh-5rem)]',
              'xl:static xl:flex xl:max-h-none xl:flex-row xl:items-center xl:overflow-visible xl:rounded-full xl:border xl:bg-white/5 xl:p-1',
              isMenuOpen ? 'flex' : 'hidden'
            )}
            id='header-nav'
          >
            {renderNav(closeMenu)}
          </nav>
        )}

        <div className='flex shrink-0 items-center gap-2 md:gap-3'>
          {actions}
          {renderNav && (
            <button
              aria-controls='header-nav'
              aria-expanded={isMenuOpen}
              aria-label={translate('header.menu')}
              className='flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors duration-300 hover:border-cyan-300/60 xl:hidden'
              type='button'
              onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
            >
              {isMenuOpen ? <CloseIcon className='h-5 w-5' /> : <MenuIcon className='h-5 w-5' />}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default HeaderShell

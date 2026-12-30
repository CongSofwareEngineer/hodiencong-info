'use client'
import HeaderShell from '../Components/HeaderShell'
import LanguageSelector from '../Components/LanguageSelector'
import NavLink from '../Components/NavLink'
import ThemeToggle from '../Components/ThemeToggle'
import UserMenu from '../Components/UserMenu'

import NavGroup from './NavGroup'

import { AUTH_NAV, HEADER_MOBILE_WIDTH } from '@/constants/navigation'
import useLanguage from '@/hooks/useLanguage'
import useMedia from '@/hooks/useMedia'

/** Header of the signed-in area: the menu of every feature */
const AuthHeader = () => {
  const { translate } = useLanguage()
  const { isMobile } = useMedia(HEADER_MOBILE_WIDTH)

  return (
    <HeaderShell
      isCompact
      actions={
        <>
          <ThemeToggle />
          <LanguageSelector />
          <UserMenu />
        </>
      }
      renderNav={(closeMenu) => (
        // Always dark like the header, its colors come from the theme
        <div className={isMobile ? 'flex flex-col' : 'megamenu gap-1'} data-theme='dark'>
          {!isMobile && <span className='megamenu-active rounded-full' />}
          {AUTH_NAV.map((item) =>
            'items' in item ? (
              <NavGroup key={item.key} group={item} onNavigate={closeMenu} />
            ) : (
              <NavLink key={item.key} href={item.link} onClick={closeMenu}>
                {translate(`header.nav.${item.key}`)}
              </NavLink>
            )
          )}
        </div>
      )}
    />
  )
}

export default AuthHeader

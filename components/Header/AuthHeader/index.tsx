'use client'
import HeaderShell from '../Components/HeaderShell'
import LanguageSelector from '../Components/LanguageSelector'
import NavLink from '../Components/NavLink'
import ThemeToggle from '../Components/ThemeToggle'
import UserMenu from '../Components/UserMenu'

import OtherMenu from './OtherMenu'

import { AUTH_NAV } from '@/constants/navigation'
import useLanguage from '@/hooks/useLanguage'

/** Header of the signed-in area: the menu of every feature */
const AuthHeader = () => {
  const { translate } = useLanguage()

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
        <>
          {AUTH_NAV.map((item) => (
            <NavLink key={item.key} href={item.link} onClick={closeMenu}>
              {translate(`header.nav.${item.key}`)}
            </NavLink>
          ))}
          <OtherMenu onNavigate={closeMenu} />
        </>
      )}
    />
  )
}

export default AuthHeader

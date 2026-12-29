'use client'
import HeaderShell from '../Components/HeaderShell'
import LanguageSelector from '../Components/LanguageSelector'
import NavLink from '../Components/NavLink'

import { DownloadIcon } from '@/components/Icons/Download'
import { LINK_CONTACT } from '@/constants/app'
import { NAV_ROUTES } from '@/constants/profile'
import useLanguage from '@/hooks/useLanguage'

/** Header of the public portfolio: only public links, all of them crawlable */
const ProfileHeader = () => {
  const { translate } = useLanguage()

  return (
    <HeaderShell
      isTransparentOnTop
      actions={
        <>
          <LanguageSelector />
          <a
            className='cine-btn cine-btn-primary group hidden h-10 whitespace-nowrap px-5 py-0 text-xs md:inline-flex'
            href={LINK_CONTACT.CV}
            rel='noopener noreferrer'
            target='_blank'
          >
            <DownloadIcon className='h-4 w-4 group-hover:animate-bounce' />
            {translate('portfolio.nav.cv')}
          </a>
        </>
      }
      renderNav={(closeMenu) => (
        <>
          {NAV_ROUTES.map((item) => (
            <NavLink key={item.key} href={item.link} onClick={closeMenu}>
              {translate(`portfolio.nav.${item.key}`)}
            </NavLink>
          ))}
          <a
            className='cine-btn cine-btn-primary mt-3 md:hidden'
            href={LINK_CONTACT.CV}
            rel='noopener noreferrer'
            target='_blank'
            onClick={closeMenu}
          >
            <DownloadIcon className='h-4 w-4' />
            {translate('portfolio.nav.cv')}
          </a>
        </>
      )}
    />
  )
}

export default ProfileHeader

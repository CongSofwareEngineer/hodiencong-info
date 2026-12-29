'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { LogOutIcon } from '@/components/Icons/Functions/LogOut'
import { UserCircleIcon } from '@/components/Icons/UserCircle'
import MyImage from '@/components/MyImage'
import useLanguage from '@/hooks/useLanguage'
import useUser from '@/hooks/useUser'

// The dropdown is open while it holds the focus
const closeDropdown = () => (document.activeElement as HTMLElement | null)?.blur()

const UserMenu = () => {
  const { user, setUser } = useUser()
  const { translate } = useLanguage()
  const router = useRouter()

  if (!user) return null

  const handleLogout = () => {
    closeDropdown()
    setUser(null)
    router.push('/')
  }

  return (
    <div className='dropdown dropdown-end'>
      <div
        aria-label={translate('header.userMenu')}
        className='relative h-10 w-10 cursor-pointer overflow-hidden rounded-full border-2 border-white/20 bg-gradient-to-tr from-cyan-400 via-violet-500 to-cyan-500 shadow-lg transition-transform duration-300 hover:scale-105'
        role='button'
        tabIndex={0}
      >
        {user.avatar ? (
          <MyImage alt={user.name || translate('header.user')} className='h-full w-full object-cover' src={user.avatar} />
        ) : (
          <span className='flex h-full w-full items-center justify-center text-white'>
            <UserCircleIcon className='h-6 w-6' />
          </span>
        )}
      </div>
      <ul className='menu dropdown-content z-50 mt-3 w-60 rounded-box border border-base-content/10 bg-base-200 p-2 text-base-content shadow-2xl'>
        <li className='menu-title'>
          <span className='block text-xs font-normal'>{translate('header.signedInAs')}</span>
          <span className='block truncate text-base-content'>{user.name || user.email || translate('header.user')}</span>
        </li>
        <li>
          <Link href='/profile' onClick={closeDropdown}>
            <UserCircleIcon className='h-5 w-5' />
            {translate('profile.title')}
          </Link>
        </li>
        <li>
          <button className='text-error' type='button' onClick={handleLogout}>
            <LogOutIcon className='h-5 w-5' />
            {translate('common.logout')}
          </button>
        </li>
      </ul>
    </div>
  )
}

export default UserMenu

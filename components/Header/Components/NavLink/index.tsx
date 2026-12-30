import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { HEADER_MOBILE_WIDTH } from '@/constants/navigation'
import useMedia from '@/hooks/useMedia'
import { cn } from '@/utils/tailwind'

/** The page the user is on */
export const ACTIVE_NAV_CLASS = 'font-semibold text-cyan-300 hover:text-cyan-300'

type NavLinkProps = {
  href: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

const NavLink = ({ href, children, className, onClick }: NavLinkProps) => {
  const isActive = usePathname() === href
  const { isMobile } = useMedia(HEADER_MOBILE_WIDTH)

  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'whitespace-nowrap px-4 uppercase tracking-[0.1em] text-white/70 transition-colors duration-300 hover:text-white',
        isMobile ? 'rounded-xl py-3 text-base' : 'rounded-full py-2 text-sm',
        isActive && ACTIVE_NAV_CLASS,
        className
      )}
      href={href}
      onClick={onClick}
    >
      {children}
    </Link>
  )
}

export default NavLink
